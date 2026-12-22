import React, { useEffect, useRef, useState } from 'react'
import { DISCORD_URL, DiscordIcon, Etoile, Lien, PiedDePage, Titre, Vague } from '../components/Commun.jsx'
import { Cordes, Ondes, dessinerBlocs } from '../components/Toiles.jsx'
import { EMPILE, poserArrets } from '../lib/arrets.js'
import { calme } from '../lib/transition.js'
import { LEMEDIA_URL, lemedia } from '../lemedia.js'
import { LUNAFM_URL, lunafm } from '../lunafm.js'

/* ============================================================
   Accueil : un écran par projet, chacun dans son propre style.
   Sur ordinateur, chaque écran glisse par-dessus le précédent.

   Pour chaque section, le défilement donne :
   e : arrivée (0 = en bas de l'écran, 1 = en place)
   c : recouvrement par la section suivante (0 → 1)
   ============================================================ */

const borne = v => Math.min(1, Math.max(0, v))

function useDefilement(ref) {
  useEffect(() => {
    const grand = matchMedia(EMPILE)
    const blocs = ref.current.querySelector('.blocs')
    // Les styles sont posés directement sur les quelques éléments qui bougent :
    // une variable CSS sur la section ferait recalculer tout son contenu à chaque image
    const suivis = new Map()
    const suivi = m => {
      if (!suivis.has(m)) {
        const voile = m.classList.contains('colle') ? m.appendChild(Object.assign(document.createElement('div'), { className: 'ombre' })) : null
        suivis.set(m, { voile, recule: [...m.querySelectorAll(':scope > .dedans, :scope > .fm > :not(canvas), :scope > .le > *')], tourne: [...m.querySelectorAll('.tourne')] })
      }
      return suivis.get(m)
    }
    let prevu = 0
    const maj = () => {
      prevu = 0
      const h = innerHeight, empile = grand.matches
      const mondes = [...ref.current.querySelectorAll('.monde')]
      const hauts = mondes.map(m => m.getBoundingClientRect().top)
      mondes.forEach((m, i) => {
        const s = suivi(m)
        const e = borne(1 - hauts[i] / h)
        const c = empile && s.voile && i + 1 < mondes.length ? borne(1 - hauts[i + 1] / h) : 0
        m.arrivee = e
        if (e > 0.3 || i === 0) m.classList.add('vu')
        // Un écran entièrement recouvert n'est plus dessiné ni animé
        m.classList.toggle('cache', c >= 1)
        if (e !== s.e) {
          s.e = e
          if (!calme()) for (const el of s.tourne) el.style.rotate = `${e * 180}deg`
          if (m.id === 'minecraft') blocs.style.transform = empile && !calme() ? `translateY(${(1 - borne(e / 0.55)) * 101}%)` : ''
        }
        if (c !== s.c) {
          s.c = c
          if (s.voile) s.voile.style.opacity = c * 0.55
          if (!calme()) for (const el of s.recule) { el.style.scale = 1 - c * 0.12; el.style.translate = `0 ${-c * 9}vh` }
        }
      })
    }
    const demande = () => { if (!prevu) prevu = requestAnimationFrame(maj) }
    let largeur = 0
    const redim = () => {
      if (blocs.clientWidth !== largeur) { largeur = blocs.clientWidth; dessinerBlocs(blocs) }
      demande()
    }
    ref.current.classList.add('anime')
    const retirerArrets = poserArrets(ref.current)
    maj()
    addEventListener('scroll', demande, { passive: true })
    const taille = new ResizeObserver(redim) // les avis arrivent après coup
    taille.observe(ref.current)
    return () => {
      retirerArrets(); cancelAnimationFrame(prevu)
      removeEventListener('scroll', demande); taille.disconnect()
      for (const { voile } of suivis.values()) voile?.remove()
    }
  }, [])
}

const donnees = async url => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} : ${res.status}`)
  return res.json()
}

export default function LandingPage({ user, onJoinClick, onNavigate }) {
  const ref = useRef(null)
  useDefilement(ref)

  return (
    <main className="accueil" ref={ref}>
      <Haut user={user} onJoinClick={onJoinClick} onNavigate={onNavigate} />
      <Ecole />
      <Roblox />
      <Minecraft />
      <Medias />
      <Hymne />
      <Equipe />
      <Avis />
      <section className="monde" id="fin">
        <Etoile style={{ width: '17vw', right: '5vw', bottom: '20vh' }} className="tourne" />
        <Etoile style={{ width: '4vw', right: '25vw', bottom: '17vh' }} className="scintille" />
        <div className="centre">
          <Titre lignes={['On t’attend', 'sur Discord']} />
          <a className="btn grand suite" href={DISCORD_URL}><DiscordIcon size={28} />Rejoindre le Discord</a>
        </div>
        <PiedDePage onNavigate={onNavigate} />
      </section>
    </main>
  )
}

function Haut({ user, onJoinClick, onNavigate }) {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    donnees('/api/stats').then(setStats).catch(err => console.error(err))
  }, [])

  // Les étoiles suivent légèrement la souris
  const suivre = e => {
    if (e.pointerType !== 'mouse') return
    e.currentTarget.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3))
  }

  return (
    <section className="monde colle" id="haut" onPointerMove={suivre}>
      <Vague />
      <Etoile style={{ width: '15vw', right: '6vw', top: '15vh', '--prof': 60 }} className="suit" />
      <Etoile style={{ width: '4.4vw', right: '24vw', top: '13vh', '--prof': 130, '--i': 1 }} className="suit" />
      <Etoile style={{ width: '2.6vw', left: '44vw', top: '22vh', '--prof': 210, '--i': 2 }} className="suit" />
      <div className="dedans">
        <img className="logo" src="/assets/logo.png" alt="" width="2400" height="500" />
        <div className="bas">
          <div>
            <h1>Un univers de projets, de créativité et de communauté</h1>
            <p className="compte">{stats ? `${stats.memberCount} membres, dont ${stats.onlineCount} en ligne en ce moment` : ' '}</p>
          </div>
          <div className="actions">
            <a className="btn" href={DISCORD_URL}><DiscordIcon />Rejoindre le Discord</a>
            <button className="lien" onClick={() => (user ? onNavigate('portal') : onJoinClick())}>Ouvrir le portail</button>
          </div>
        </div>
      </div>
    </section>
  )
}

const SALONS = ['salle-des-profs', 'plateau-sportif', 'récréation', 'infirmerie', 'amphithéâtre', 'cantine', 'cdi']

function Ecole() {
  const [actif, setActif] = useState(2)
  useEffect(() => {
    if (calme()) return
    const t = setInterval(() => setActif(a => (a + 1) % SALONS.length), 1400)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="monde colle" id="ecole">
      <Etoile style={{ width: '11vw', right: '5vw', top: '13vh' }} className="tourne" />
      <Etoile style={{ width: '3vw', right: '19vw', top: '30vh' }} className="scintille petite" />
      <div className="dedans">
        <Titre lignes={['Luna', 'School']} className="long" />
        <div className="deux">
          <div className="suite">
            <p className="etat">Saison 5</p>
            <p className="txt">Une école entière sur Discord. Tu deviens élève, prof ou membre du personnel, avec un vrai emploi du temps, des notes et un ENT.</p>
            <div className="actions">
              <a className="btn" href={DISCORD_URL}>S’inscrire</a>
              <a className="lien" href="https://ent.lunaverse.fr">ENT</a>
              <a className="lien" href="https://pronote.lunaverse.fr">Pronote</a>
              <a className="lien" href="https://ent.lunaverse.fr/recrutement">Recrutement</a>
            </div>
          </div>
          <ul className="salons" aria-label="Quelques salons du serveur" style={{ '--actif': actif }}>
            {SALONS.map((s, i) => <li key={s} className={i === actif ? 'on' : ''} style={{ '--i': SALONS.length - 1 - i }}>{s}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

const PHOTOS = ['rue', 'arbre', 'mairie']

function Roblox() {
  const [photo, setPhoto] = useState(0)
  useEffect(() => {
    if (calme()) return
    const t = setInterval(() => setPhoto(p => (p + 1) % PHOTOS.length), 4200)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="monde colle" id="roblox">
      <div className="photos" aria-hidden="true">
        {PHOTOS.map((p, i) => <img key={p} src={`/assets/roblox-${p}.webp`} alt="" decoding="async" className={i === photo ? 'on' : ''} />)}
      </div>
      <div className="dedans">
        <Titre lignes={['Roblox']} />
        <p className="txt suite">Une ville à explorer avec la communauté : ses rues, sa mairie, son théâtre et ses lignes de bus.</p>
        <div className="actions suite">
          <a className="btn" href="https://www.roblox.com/fr/games/79755605122846/LunaVerse">Jouer sur Roblox</a>
        </div>
      </div>
    </section>
  )
}

function Minecraft() {
  return (
    <section className="monde colle" id="minecraft">
      <canvas className="blocs" aria-hidden="true" />
      <div className="dedans">
        <Titre lignes={['Minecraft']} />
        <p className="txt suite">La saison 2 se prépare : un roleplay moddé. Le serveur ouvre début 2027.</p>
        <div className="actions suite">
          <a className="btn" href={DISCORD_URL}>Suivre les annonces sur Discord</a>
        </div>
      </div>
      <div className="themes">
        {['Fantasy', 'Magie', 'Tech'].map((t, i) => <span key={t} className={t.toLowerCase()} style={{ '--i': i }}><b>{t}</b></span>)}
      </div>
    </section>
  )
}

function Medias() {
  const le = lemedia(), fm = lunafm()
  return (
    <section className="monde colle" id="medias">
      <div className="fm">
        <Ondes />
        <img src="/assets/lunafm-large.png" alt="Luna'FM" width="1600" height="308" />
        <h2>{fm.titre}</h2>
        <p>La webradio de LunaVerse, animée par les membres.</p>
        {fm.visible && <a className="btn" href={LUNAFM_URL}>{fm.bouton}</a>}
      </div>
      <div className="le">
        <img src="/assets/lemedia.svg" alt="LEmedia" width="1074" height="216" />
        <h2>{le.titre}</h2>
        <p>La webtélé de LunaVerse, avec ses films, ses séries et ses animes.</p>
        {le.ouvert && <a className="btn" href={LEMEDIA_URL}>Aller sur LEmedia</a>}
      </div>
    </section>
  )
}

const JOBS_URL = 'https://jobs.lunaverse.fr'
const EQUIPES = { lunafm: 'Luna’FM', lemedia: 'LEmedia', staff: 'Staff et projets', school: 'School RP' }

// Les postes ouverts viennent de jobs.lunaverse.fr. Sans réponse, on montre les équipes.
function Equipe() {
  const [postes, setPostes] = useState(null)
  useEffect(() => {
    donnees(`${JOBS_URL}/api/postes`).then(l => setPostes(Array.isArray(l) ? l.slice(0, 5) : [])).catch(() => setPostes([]))
  }, [])
  const lignes = postes?.length
    ? postes.map(p => ({ cle: p.id, titre: p.titre, equipe: EQUIPES[p.equipe] || '', url: p.lien || `${JOBS_URL}/poste/${p.id}` }))
    : Object.entries(EQUIPES).map(([k, n]) => ({ cle: k, titre: n, equipe: '', url: JOBS_URL }))
  return (
    <section className="monde colle" id="equipe">
      <div className="dedans">
        <Titre lignes={['Rejoins', 'l’équipe']} />
        <div className="suite">
          <p className="txt">La radio, la web télé, le serveur et les projets tournent grâce à des bénévoles. Il faut avoir 14 ans, être sur le Discord, et avoir envie.</p>
        </div>
        <ul className="postes suite" aria-label={postes?.length ? 'Postes ouverts' : 'Équipes'}>
          {lignes.map(l => (
            <li key={l.cle}><a href={l.url}><b>{l.titre}</b>{l.equipe && <span>{l.equipe}</span>}</a></li>
          ))}
        </ul>
        <div className="actions suite"><a className="btn" href={JOBS_URL}>Voir tous les postes</a></div>
      </div>
    </section>
  )
}

function Hymne() {
  return (
    <section className="monde colle" id="hymne">
      <Cordes />
      <div className="dedans">
        <Titre lignes={['L’hymne']} />
        <div className="suite">
          <p className="txt">Écrit pour Luna School, repris en symphonique, en latino et dans d’autres versions.</p>
          <div className="actions"><a className="btn" href="https://hymne.lunaverse.fr">Écouter les 6 versions</a></div>
        </div>
      </div>
    </section>
  )
}

const nettoyerRole = role => (role || '').replace(/^[\s・•·]+/, '').trim() || 'Membre'

function Avis() {
  const [avis, setAvis] = useState([])
  const liste = useRef(null)

  useEffect(() => {
    donnees('/api/avis').then(setAvis).catch(err => console.error(err))
  }, [])

  // Chaque message s'écrit quand il entre à l'écran
  useEffect(() => {
    if (!liste.current) return
    const vue = new IntersectionObserver(entrees => entrees.forEach(e => {
      // Quand on remonte de la fin, les messages sont déjà écrits
      if (document.querySelector('#fin.vu')) { e.target.classList.add('ecrit', 'deja'); vue.unobserve(e.target) }
      else if (e.isIntersecting) { e.target.classList.add('ecrit'); vue.unobserve(e.target) }
    }), { rootMargin: '0px 0px -12% 0px' })
    for (const li of liste.current.children) vue.observe(li)
    return () => vue.disconnect()
  }, [avis])

  if (!avis.length) return null

  return (
    <section className="monde" id="avis">
      <Titre lignes={['Ce que', 'les membres', 'en disent']} />
      <ul className="fil" ref={liste}>
        {avis.map(a => (
          <li key={a.id}>
            {a.authorAvatar ? <img src={a.authorAvatar} alt="" loading="lazy" width="56" height="56" /> : <i className="initiale">{a.authorName?.charAt(0) || '?'}</i>}
            <div><b>{a.authorName}</b><small>{nettoyerRole(a.authorRole)}</small></div>
            <div className="message">
              <span className="points" aria-hidden="true"><i /><i /><i /></span>
              <p>{a.content}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
