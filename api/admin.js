import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { ADMIN_USER_IDS, DISCORD_CLIENT_ID, LUNAVERSE_GUILD_ID, ROLE_ADMIN_ID } from '../src/lib/identifiants.js'

/* Écritures du tableau de bord. Le site n'écrit plus lui-même dans Firebase :
   il passe par ici, et on vérifie auprès de Discord que la personne est admin. */

const DISCORD = 'https://discord.com/api/v10'

class Refus extends Error {
  constructor(statut, message) { super(message); this.statut = statut }
}

function base() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new Refus(503, 'La clé Firebase n’est pas encore installée dans Vercel.')
  if (!getApps().length) {
    let cle
    try { cle = cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) } catch {
      throw new Refus(503, 'La clé Firebase installée dans Vercel est illisible. Recolle tout le contenu du fichier.')
    }
    initializeApp({ credential: cle })
  }
  return getFirestore()
}

async function verifierAdmin(req) {
  const jeton = /^Bearer ([\w.-]+)$/.exec(req.headers.authorization || '')?.[1]
  if (!jeton) throw new Refus(401, 'Connecte-toi avec Discord pour continuer.')

  const res = await fetch(`${DISCORD}/oauth2/@me`, { headers: { Authorization: `Bearer ${jeton}` } })
  if (res.status === 401) throw new Refus(401, 'Ta connexion Discord a expiré. Déconnecte-toi, puis reconnecte-toi.')
  if (!res.ok) throw new Refus(502, 'Discord ne répond pas. Réessaie dans un instant.')
  const { application, user } = await res.json()
  // Un jeton délivré par une autre application que la nôtre ne compte pas
  if (application?.id !== DISCORD_CLIENT_ID || !user?.id) throw new Refus(401, 'Connecte-toi avec Discord pour continuer.')
  if (ADMIN_USER_IDS.includes(user.id)) return

  const membre = await fetch(`${DISCORD}/guilds/${LUNAVERSE_GUILD_ID}/members/${user.id}`, {
    headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` },
  })
  if (!membre.ok && membre.status !== 404) throw new Refus(502, 'Discord ne répond pas. Réessaie dans un instant.')
  const roles = membre.ok ? (await membre.json()).roles : []
  if (!roles.includes(ROLE_ADMIN_ID)) throw new Refus(403, 'Ton compte Discord n’a pas le rôle administrateur.')
}

function texte(valeur, nom, max, obligatoire = false) {
  if (valeur != null && typeof valeur !== 'string') throw new Refus(400, `${nom} : valeur incorrecte.`)
  const propre = (valeur || '').trim()
  if (obligatoire && !propre) throw new Refus(400, `${nom} : à remplir.`)
  if (propre.length > max) throw new Refus(400, `${nom} : ${max} caractères maximum.`)
  return propre
}
const idDiscord = valeur => {
  const id = texte(valeur, 'ID Discord', 21)
  if (id && !/^\d{15,21}$/.test(id)) throw new Refus(400, 'ID Discord : une suite de chiffres est attendue.')
  return id
}

const ACTIONS = {
  async 'modifier-fiche'({ id, description, role, roleColor }) {
    const membre = idDiscord(id)
    if (!membre) throw new Refus(400, 'Membre inconnu.')
    const couleur = texte(roleColor, 'Couleur', 7)
    if (couleur && !/^#[0-9a-f]{6}$/i.test(couleur)) throw new Refus(400, 'Couleur : écris-la comme #5C7CFF.')
    const fiche = { description: texte(description, 'Description', 1000), role: texte(role, 'Rôle affiché', 100), roleColor: couleur }
    // merge : les autres fiches et les autres champs ne bougent pas
    await base().doc('team/data').set({ [membre]: fiche }, { merge: true })
    return { fiche }
  },

  async 'publier-avis'(corps) {
    const photo = texte(corps.authorAvatar, 'Lien de la photo', 500)
    if (photo && !photo.startsWith('https://')) throw new Refus(400, 'Lien de la photo : il doit commencer par https://')
    const avis = {
      discordId: idDiscord(corps.discordId),
      authorName: texte(corps.authorName, 'Pseudo', 100, true),
      authorRole: texte(corps.authorRole, 'Rôle affiché', 100) || 'Membre',
      authorAvatar: photo || 'https://cdn.discordapp.com/embed/avatars/0.png',
      content: texte(corps.content, 'Avis', 2000, true),
      createdAt: Date.now(),
    }
    const ref = await base().collection('avis').add(avis)
    return { avis: { id: ref.id, ...avis } }
  },

  async 'supprimer-avis'({ id }) {
    if (typeof id !== 'string' || !/^[\w-]{1,100}$/.test(id)) throw new Refus(400, 'Avis inconnu.')
    await base().collection('avis').doc(id).delete()
    return {}
  },
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' })
  try {
    await verifierAdmin(req)
    const corps = req.body && typeof req.body === 'object' ? req.body : {}
    if (!Object.hasOwn(ACTIONS, corps.action)) throw new Refus(400, 'Action inconnue.')
    res.status(200).json(await ACTIONS[corps.action](corps))
  } catch (e) {
    if (e instanceof Refus) return res.status(e.statut).json({ error: e.message })
    console.error('[admin]', e)
    res.status(500).json({ error: 'L’enregistrement a échoué. Réessaie dans un instant.' })
  }
}
