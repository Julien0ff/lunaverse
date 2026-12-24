// node --experimental-test-module-mocks --test tests/
import assert from 'node:assert/strict'
import { beforeEach, mock, test } from 'node:test'
import { ADMIN_USER_IDS, DISCORD_CLIENT_ID, ROLE_ADMIN_ID } from '../src/lib/identifiants.js'

let ecrits, discord
const noter = (...a) => ecrits.push(a)
class CleAbsente extends Error {}
mock.module('../api/_firestore.js', { namedExports: { CleAbsente, base: () => {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new CleAbsente('absente')
  return {
    doc: chemin => ({ set: async (...a) => noter('set', chemin, ...a) }),
    collection: nom => ({ add: async v => { noter('add', nom, v); return { id: 'nouveau' } }, doc: id => ({ delete: async () => noter('delete', nom, id) }) }),
  }
} } })
const { default: handler } = await import('../api/admin.js')

globalThis.fetch = async url => {
  const r = url.includes('/oauth2/') ? discord.moi : discord.membre
  return { ok: r.statut === 200, status: r.statut, json: async () => r.corps }
}
const moi = (id, app = DISCORD_CLIENT_ID) => ({ statut: 200, corps: { application: { id: app }, user: { id } } })
const appel = async (body, { auth = 'Bearer abc', method = 'POST' } = {}) => {
  const res = { setHeader() {}, status(s) { this.statut = s; return this }, json(c) { this.corps = c; return this } }
  await handler({ method, headers: { authorization: auth }, body }, res)
  return res
}
const avis = { action: 'publier-avis', discordId: '1064801165201641592', authorName: 'Luna', content: 'Super' }

beforeEach(() => {
  process.env.FIREBASE_SERVICE_ACCOUNT = '{}'
  ecrits = []
  discord = { moi: moi('222222222222222222'), membre: { statut: 200, corps: { roles: [ROLE_ADMIN_ID] } } }
})
const refuse = async (statut, body = avis, options) => {
  assert.equal((await appel(body, options)).statut, statut)
  assert.deepEqual(ecrits, [])
}

test('refuse sans jeton', () => refuse(401, avis, { auth: '' }))
test('refuse un jeton expiré', () => { discord.moi = { statut: 401 }; return refuse(401) })
test('refuse le jeton d’une autre application, même pour un admin', () => { discord.moi = moi(ADMIN_USER_IDS[0], '999'); return refuse(401) })
test('refuse un membre sans le rôle', () => { discord.membre.corps.roles = ['1']; return refuse(403) })
test('refuse quelqu’un hors du serveur', () => { discord.membre = { statut: 404 }; return refuse(403) })
test('refuse si Discord est en panne', () => { discord.membre = { statut: 500 }; return refuse(502) })
test('refuse GET', () => refuse(405, avis, { method: 'GET' }))
test('refuse une action inconnue', async () => { await refuse(400, { action: 'constructor' }); await refuse(400, null) })
test('refuse les données incorrectes', async () => {
  await refuse(400, { ...avis, content: '  ' })
  await refuse(400, { ...avis, content: 'a'.repeat(2001) })
  await refuse(400, { ...avis, authorName: { a: 1 } })
  await refuse(400, { ...avis, authorAvatar: 'javascript:alert(1)' })
  await refuse(400, { action: 'modifier-fiche', id: 'config', description: 'x' })
  await refuse(400, { action: 'modifier-fiche', id: '222222222222222222', roleColor: 'red' })
  await refuse(400, { action: 'supprimer-avis', id: '../team/data' })
})
test('prévient quand la clé manque', () => { delete process.env.FIREBASE_SERVICE_ACCOUNT; return refuse(503) })
test('un admin publie, sans pouvoir ajouter d’autres champs', async () => {
  const r = await appel({ ...avis, pirate: 1 })
  assert.equal(r.statut, 200); assert.equal(r.corps.avis.id, 'nouveau')
  assert.deepEqual(Object.keys(ecrits[0][2]).sort(), ['authorAvatar', 'authorName', 'authorRole', 'content', 'createdAt', 'discordId'])
})
test('un admin modifie une seule fiche', async () => {
  await appel({ action: 'modifier-fiche', id: '333333333333333333', description: ' Bonjour ', role: '', roleColor: '' })
  assert.deepEqual(ecrits, [['set', 'team/data', { '333333333333333333': { description: 'Bonjour', role: '', roleColor: '' } }, { merge: true }]])
})
test('un admin supprime un avis, et le compte de secours passe', async () => {
  discord.moi = moi(ADMIN_USER_IDS[0]); discord.membre = { statut: 500 }
  assert.equal((await appel({ action: 'supprimer-avis', id: 'uA0b0wSZ2cKrQ5sj5Fyu' })).statut, 200)
  assert.deepEqual(ecrits, [['delete', 'avis', 'uA0b0wSZ2cKrQ5sj5Fyu']])
})
