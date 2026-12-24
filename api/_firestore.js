/* Firestore par son API REST : marche sur Cloudflare Workers, où firebase-admin ne tourne pas.
   Lectures publiques avec la clé web, écritures signées avec le compte de service. */

const PROJET = 'lunaverse-88e6c'
const CLE_WEB = 'AIzaSyDmvjX6wc5OoaG3Eyu2-hq_R3GcbCYBu14'
const RACINE = `https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents`

export class CleAbsente extends Error {}

/* ---- valeurs Firestore <-> JS ---- */
function versFs(v) {
  if (v === null || v === undefined) return { nullValue: null }
  if (typeof v === 'boolean') return { booleanValue: v }
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (typeof v === 'string') return { stringValue: v }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(versFs) } }
  return { mapValue: { fields: champs(v) } }
}
const champs = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, versFs(v)]))

function depuisFs(v) {
  if ('nullValue' in v) return null
  if ('booleanValue' in v) return v.booleanValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('stringValue' in v) return v.stringValue
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(depuisFs)
  if ('mapValue' in v) return lireChamps(v.mapValue.fields || {})
  return null
}
const lireChamps = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, depuisFs(v)]))
const idDe = nom => nom.split('/').pop()

/* ---- lectures publiques ---- */
export async function lireDoc(chemin) {
  const r = await fetch(`${RACINE}/${chemin}?key=${CLE_WEB}`)
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`Firestore ${r.status}`)
  return lireChamps((await r.json()).fields || {})
}

export async function lireCollection(nom) {
  const liste = []
  let page = ''
  do {
    const r = await fetch(`${RACINE}/${nom}?key=${CLE_WEB}&pageSize=300${page ? `&pageToken=${page}` : ''}`)
    if (!r.ok) throw new Error(`Firestore ${r.status}`)
    const d = await r.json()
    for (const doc of d.documents || []) liste.push({ id: idDe(doc.name), ...lireChamps(doc.fields || {}) })
    page = d.nextPageToken || ''
  } while (page)
  return liste
}

/* ---- jeton du compte de service (JWT RS256 signé avec WebCrypto) ---- */
let jeton = null
const b64url = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const b64urlTexte = s => b64url(new TextEncoder().encode(s))

async function jetonAcces() {
  if (jeton && jeton.fin > Date.now() + 60_000) return jeton.valeur
  const brut = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!brut) throw new CleAbsente('absente')
  let compte
  try { compte = JSON.parse(brut) } catch { throw new CleAbsente('illisible') }
  if (!compte.private_key || !compte.client_email) throw new CleAbsente('illisible')

  const pem = compte.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '')
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0))
  const cle = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const maintenant = Math.floor(Date.now() / 1000)
  const entete = b64urlTexte(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const corps = b64urlTexte(JSON.stringify({
    iss: compte.client_email, scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token', iat: maintenant, exp: maintenant + 3600,
  }))
  const signature = b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cle, new TextEncoder().encode(`${entete}.${corps}`)))
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${entete}.${corps}.${signature}` }),
  })
  if (!r.ok) throw new Error(`Google OAuth ${r.status}`)
  const d = await r.json()
  jeton = { valeur: d.access_token, fin: Date.now() + d.expires_in * 1000 }
  return jeton.valeur
}

async function ecrire(url, init) {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${await jetonAcces()}`, 'Content-Type': 'application/json' } })
  if (!r.ok) throw new Error(`Firestore ${r.status}`)
  return r.json()
}

/* ---- même interface que firebase-admin pour ce dont le site a besoin ---- */
export function base() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new CleAbsente('absente')
  return {
    doc: chemin => ({
      // set(..., { merge: true }) : seuls les champs donnés changent
      async set(donnees) {
        // fusion en profondeur, comme firebase-admin : on liste chaque feuille
        const feuilles = (o, avant = []) => Object.entries(o).flatMap(([k, v]) =>
          v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length ? feuilles(v, [...avant, k]) : [[...avant, k]])
        const masque = feuilles(donnees)
          .map(p => `updateMask.fieldPaths=${encodeURIComponent(p.map(k => '`' + k.replace(/[`\\]/g, '\\$&') + '`').join('.'))}`).join('&')
        await ecrire(`${RACINE}/${chemin}?${masque}`, { method: 'PATCH', body: JSON.stringify({ fields: champs(donnees) }) })
      },
    }),
    collection: nom => ({
      async add(donnees) {
        const d = await ecrire(`${RACINE}/${nom}`, { method: 'POST', body: JSON.stringify({ fields: champs(donnees) }) })
        return { id: idDe(d.name) }
      },
      doc: id => ({ delete: () => ecrire(`${RACINE}/${nom}/${id}`, { method: 'DELETE' }) }),
    }),
  }
}
