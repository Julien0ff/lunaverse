import React, { useEffect, useRef, useState } from 'react'
import { Etoile, PiedDePage, Titre } from '../components/Commun.jsx'

/* Équipe : données de /api/team (rôles Discord + descriptions de l'admin) */

const SANS_DESCRIPTION = 'Aucune description pour le moment.'
const NOMS = { 'H. Administration': 'Haute administration' }

export default function TeamPage({ onNavigate }) {
  const [equipe, setEquipe] = useState(null)
  const [erreur, setErreur] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    fetch('/api/team')
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then(setEquipe)
      .catch(err => { console.error('Error fetching team:', err); setErreur(true) })
  }, [])

  useEffect(() => {
    if (!equipe) return
    const vue = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vu'); vue.unobserve(e.target) }
    }), { rootMargin: '0px 0px -15% 0px' })
    for (const g of ref.current.querySelectorAll('.groupe')) vue.observe(g)
    return () => vue.disconnect()
  }, [equipe])

  // Regroupe par rôle en gardant l'ordre de l'API
  const groupes = new Map()
  for (const m of equipe || []) {
    const role = m.role || 'Staff'
    groupes.set(role, [...(groupes.get(role) || []), m])
  }

  return (
    <main className="page-pleine entree" ref={ref}>
      <header className="entete">
        <Etoile className="scintille" style={{ width: '12vw', right: '7vw', top: '19vh' }} />
        <Titre as="h1" lignes={['L’équipe']} />
        <p className="txt apres" style={{ marginBottom: 0 }}>Les personnes qui font vivre LunaVerse au quotidien.</p>
      </header>

      {erreur && <p className="message-page">L’équipe n’a pas pu être chargée. Recharge la page pour réessayer.</p>}
      {!equipe && !erreur && <div className="attente" role="status" aria-label="Chargement de l’équipe"><Etoile /><Etoile /><Etoile /></div>}

      {[...groupes].map(([role, membres]) => (
        <section className="groupe" key={role}>
          <h2>{NOMS[role] || role}</h2>
          <ul className="membres">
            {membres.map((m, i) => (
              <li className="membre" key={m.id} style={{ '--i': i, '--couleur': m.roleColor }}>
                <div className="portrait">{m.avatarUrl ? <img src={m.avatarUrl} alt="" loading="lazy" /> : (m.name || '?').charAt(0).toUpperCase()}</div>
                <div>
                  <b>{m.name || 'Membre'}</b>
                  {m.description && m.description !== SANS_DESCRIPTION && <p>{m.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <PiedDePage onNavigate={onNavigate} />
    </main>
  )
}
