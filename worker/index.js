/* Point d'entrée Cloudflare : /api/* passe par les fonctions de api/, le reste est servi
   depuis dist/ (le site React, avec retour sur index.html pour les pages). */
import admin from '../api/admin.js'
import avis from '../api/avis.js'
import discordUser from '../api/discord-user.js'
import stats from '../api/stats.js'
import team from '../api/team.js'

const API = { admin, avis, 'discord-user': discordUser, stats, team }

// Les fonctions gardent leur forme (req, res) : on traduit dans les deux sens
async function appeler(handler, request) {
  const url = new URL(request.url)
  let body
  if (request.method === 'POST') { try { body = await request.json() } catch { body = undefined } }
  const req = {
    method: request.method,
    headers: Object.fromEntries([...request.headers].map(([k, v]) => [k.toLowerCase(), v])),
    query: Object.fromEntries(url.searchParams),
    body,
  }
  const entetes = new Headers({ 'Content-Type': 'application/json; charset=utf-8' })
  let statut = 200, corps = ''
  const res = {
    setHeader(k, v) { entetes.set(k, v); return this },
    status(s) { statut = s; return this },
    json(o) { corps = JSON.stringify(o); return this },
    send(t) { corps = typeof t === 'string' ? t : JSON.stringify(t); return this },
    end() { return this },
  }
  await handler(req, res)
  return new Response(corps, { status: statut, headers: entetes })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === 'www.lunaverse.fr') {
      url.hostname = 'lunaverse.fr'
      return Response.redirect(url.toString(), 301)
    }
    const m = /^\/api\/([\w-]+)\/?$/.exec(url.pathname)
    if (m) {
      const handler = Object.hasOwn(API, m[1]) ? API[m[1]] : null
      if (!handler) return Response.json({ error: 'Introuvable.' }, { status: 404 })
      return appeler(handler, request)
    }
    return env.ASSETS.fetch(request)
  },
}
