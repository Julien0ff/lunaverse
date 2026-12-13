import React, { useEffect, useRef, useState } from 'react'
import { DISCORD_URL, DiscordIcon, Etoile, Lien, PiedDePage, Titre, Vague } from '../components/Commun.jsx'
import { Cordes, Ondes, dessinerBlocs } from '../components/Toiles.jsx'
import { EMPILE, poserArrets } from '../lib/arrets.js'
import { calme } from '../lib/transition.js'

/* ============================================================
   Accueil : un écran par projet, chacun dans son propre style.
   Sur ordinateur, chaque écran glisse par-dessus le précédent.

   Le défilement alimente deux variables CSS par section :
   --e : arrivée (0 = en bas de l'écran, 1 = en place)
   --c : recouvrement par la section suivante (0 → 1)
   ============================================================ */

const borne = v => Math.min(1, Math.max(0, v))

function useDefilement(ref) {
  useEffect(() => {
    const blocs = ref.current.querySelector('.blocs')
    let prevu = 0, dernier = -1
    const maj = () => {
      prevu = 0
      const h = innerHeight
      const mondes = [...ref.current.querySelectorAll('.monde')]
      const hauts = mondes.map(m => m.getBoundingClientRect().top)
      mondes.forEach((m, i) => {
        const e = borne(1 - hauts[i] / h)
        m.style.setProperty('--e', e.toFixed(4))
        m.style.setProperty('--c', (i + 1 < mondes.length ? borne(1 - hauts[i + 1] / h) : 0).toFixed(4))
        if (e > 0.3 || i === 0) m.classList.add('vu')
        if (m.id === 'minecraft') {
          const avance = calme() ? 1 : borne((h + (matchMedia(EMPILE).matches ? 0 : blocs.clientHeight) - hauts[i]) / (h * 0.5))
          if (avance !== dernier) { dernier = avance; dessinerBlocs(blocs, avance) }
        }
      })
    }
    const demande = () => { if (!prevu) prevu = requestAnimationFrame(maj) }
    const redim = () => { dernier = -1; demande() }
    ref.current.classList.add('anime')
    const retirerArrets = poserArrets(ref.current)
    maj()
    addEventListener('scroll', demande, { passive: true })
    const taille = new ResizeObserver(redim) // les avis arrivent après coup
    taille.observe(ref.current)
    return () => { retirerArrets(); cancelAnimationFrame(prevu); removeEventListener('scroll', demande); taille.disconnect() }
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
              <a className="lien" href="https://recrutement.lunaverse.fr">Recrutement</a>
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
        {PHOTOS.map((p, i) => <img key={p} src={`/assets/roblox-${p}.webp`} alt="" loading="lazy" className={i === photo ? 'on' : ''} />)}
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
  return (
    <section className="monde colle" id="medias">
      <div className="fm">
        <Ondes />
        <img src="/assets/lunafm-large.png" alt="Luna'FM" width="1600" height="308" />
        <h2>Bientôt de retour</h2>
        <p>La webradio de LunaVerse, animée par les membres.</p>
      </div>
      <div className="le">
        <img src="/assets/lemedia.svg" alt="LEmedia" width="1074" height="216" />
        <h2>Bientôt de retour</h2>
        <p>La webtélé de LunaVerse, avec ses films, ses séries et ses animes.</p>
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
      if (e.isIntersecting) { e.target.classList.add('ecrit'); vue.unobserve(e.target) }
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
