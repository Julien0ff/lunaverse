import React, { useEffect, useState } from 'react'
import { Etoile, Lien } from './Commun.jsx'

const PAGES = [
  { page: 'team', to: '/equipe', label: 'Équipe' },
  { page: 'our-story', to: '/histoire', label: 'Histoire' },
]
const REGLEMENT = 'https://rules.lunaverse.fr'

const trait = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }

function Son({ audio }) {
  return (
    <div className="son">
      <button className="rond" onClick={audio.toggleMute} aria-label={audio.muted ? 'Activer la musique' : 'Couper la musique'}>
        <svg width="20" height="20" viewBox="0 0 24 24" {...trait} aria-hidden="true">
          <path d="M11 5 6 9H2v6h4l5 4z" />
          {audio.muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
        </svg>
      </button>
      <div className="reglage">
        <input type="range" min="0" max="1" step="0.01" aria-label="Volume de la musique" className="volume-slider" value={audio.muted ? 0 : audio.volume} onChange={e => audio.changeVolume(parseFloat(e.target.value))} />
      </div>
    </div>
  )
}

function Profil({ user, onNavigate }) {
  return (
    <Lien to="/portail" page="portal" onNavigate={onNavigate} className="profil" title="Ouvrir le portail">
      {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <i>{user.name.charAt(0).toUpperCase()}</i>}
      <span>{user.name}</span>
    </Lien>
  )
}

export default function Navbar({ user, currentPage, audio, onNavigate, onLoginClick, onLogout }) {
  const [ouvert, setOuvert] = useState(false)

  useEffect(() => {
    if (!ouvert) return
    const echap = e => e.key === 'Escape' && setOuvert(false)
    document.body.style.overflow = 'hidden'
    addEventListener('keydown', echap)
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', echap) }
  }, [ouvert])

  const aller = page => { setOuvert(false); onNavigate(page) }

  return (
    <>
      <nav className="menu" aria-label="Menu principal">
        <Lien to="/" page="landing" onNavigate={aller} className="marque"><img src="/assets/logo.png" alt="LunaVerse, accueil" width="125" height="26" /></Lien>
        {PAGES.map(p => (
          <Lien key={p.page} to={p.to} page={p.page} onNavigate={aller} className="page" aria-current={currentPage === p.page ? 'page' : undefined}>{p.label}<Etoile className="repere" /></Lien>
        ))}
        <a className="page" href={REGLEMENT}>Règlement<Etoile className="repere" /></a>
        {audio?.shouldPlay && <Son audio={audio} />}
        {user ? (
          <>
            <Profil user={user} onNavigate={aller} />
            <button className="rond sortir" onClick={onLogout} aria-label="Se déconnecter" title="Se déconnecter">
              <svg width="18" height="18" viewBox="0 0 24 24" {...trait} aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" /></svg>
            </button>
          </>
        ) : <button className="btn" onClick={onLoginClick}>Se connecter</button>}
        <button className="rond burger" onClick={() => setOuvert(o => !o)} aria-expanded={ouvert} aria-controls="volet" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} />
      </nav>

      <div className={`volet ${ouvert ? 'ouvert' : ''}`} id="volet">
        <Lien to="/" page="landing" onNavigate={aller} className="page">Accueil</Lien>
        {PAGES.map(p => <Lien key={p.page} to={p.to} page={p.page} onNavigate={aller} className="page">{p.label}</Lien>)}
        <a className="page" href={REGLEMENT}>Règlement</a>
        <div className="bas-volet">
          {user ? (
            <><Profil user={user} onNavigate={aller} /><button className="lien" onClick={() => { setOuvert(false); onLogout() }}>Se déconnecter</button></>
          ) : <button className="btn" onClick={() => { setOuvert(false); onLoginClick() }}>Se connecter</button>}
        </div>
      </div>
    </>
  )
}
