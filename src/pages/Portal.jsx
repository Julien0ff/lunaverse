import React from 'react'
import { DISCORD_URL, Etoile, PiedDePage, Titre } from '../components/Commun.jsx'
import { LEMEDIA_URL, lemedia } from '../lemedia.js'
import { LUNAFM_URL, lunafm } from '../lunafm.js'

/* Portail : un bloc par projet, aux couleurs de chacun */

const BLOCS = [
  {
    id: 'school', titre: 'Luna School', taille: 'large', fond: '#fff', encre: '#000049',
    liens: [
      { label: 'ENT', detail: 'Ton espace de travail', url: 'https://ent.lunaverse.fr' },
      { label: 'Pronote', detail: 'Notes, emploi du temps, bulletins', url: 'https://pronote.lunaverse.fr' },
      { label: 'Inscription', detail: 'Devenir élève, sur Discord', url: DISCORD_URL },
      { label: 'Recrutement', detail: 'Rejoindre l’équipe pédagogique', url: 'https://ent.lunaverse.fr/recrutement' },
    ],
  },
  { id: 'roblox', titre: 'Roblox', taille: 'court', classe: 'photo', liens: [{ label: 'Jouer', detail: 'La ville LunaVerse', url: 'https://www.roblox.com/fr/games/79755605122846/LunaVerse' }] },
  { id: 'hymne', titre: 'L’hymne', taille: 'court', fond: '#2B2170', encre: '#fff', liens: [{ label: 'Écouter', detail: 'Les 6 versions et les paroles', url: 'https://hymne.lunaverse.fr' }] },
  { id: 'fm', titre: 'Luna’FM', logo: '/assets/lunafm-large.png', taille: 'court', fond: '#1C2BD6', encre: '#fff', ...(lunafm().visible ? { liens: [{ label: 'Écouter', detail: lunafm().detail, url: LUNAFM_URL }] } : { texte: 'La webradio revient bientôt.' }) },
  { id: 'le', titre: 'LEmedia', logo: '/assets/lemedia.svg', taille: 'court', fond: '#FDFD9A', encre: '#3C35A8', ...(lemedia().ouvert ? { liens: [{ label: 'Regarder', detail: 'La webtélé, avec ton Discord', url: LEMEDIA_URL }] } : { texte: 'La webtélé revient bientôt.' }) },
  {
    id: 'communaute', titre: 'Communauté', taille: 'demi', fond: '#5C7CFF', encre: '#000038',
    liens: [
      { label: 'Discord', detail: 'Ouvrir le serveur', url: DISCORD_URL },
      { label: 'Règlement et CGU', detail: 'Les règles à connaître', url: 'https://rules.lunaverse.fr' },
    ],
  },
  { id: 'minecraft', titre: 'Minecraft', taille: 'demi', fond: '#15864B', encre: '#fff', texte: 'La saison 2 ouvre début 2027. Les annonces passent par le Discord.' },
  {
    id: 'admin', titre: 'Administration', taille: 'plein', admin: true, fond: '#000038', encre: '#fff',
    liens: [
      { label: 'Admin ENT', detail: 'Panneau de l’ENT', url: 'https://ent.lunaverse.fr/admin' },
      { label: 'Équipe et avis', detail: 'Gérer le staff et les avis du site', page: 'admin-team' },
    ],
  },
]

function Entrer({ lien, onNavigate }) {
  const contenu = <><span>{lien.label}<small>{lien.detail}</small></span><Etoile /></>
  return lien.page
    ? <button className="entrer" onClick={() => onNavigate(lien.page)}>{contenu}</button>
    : <a className="entrer" href={lien.url} target="_blank" rel="noopener noreferrer">{contenu}</a>
}

export default function Portal({ user, onNavigate }) {
  const blocs = BLOCS.filter(b => !b.admin || user.role === 'admin')
  return (
    <main className="page-pleine entree">
      <header className="entete">
        <Titre as="h1" lignes={['Bonjour', user.name]} className="bonjour" />
      </header>
      <div className="portail">
        {blocs.map((b, i) => (
          <section key={b.id} className={`bloc ${b.taille} ${b.classe || ''}`} style={{ '--i': i, '--fond-bloc': b.fond, '--encre': b.encre }}>
            <h2>{b.logo ? <img className="logo-bloc" src={b.logo} alt={b.titre} /> : b.titre}</h2>
            {b.texte && <p>{b.texte}</p>}
            {b.liens && <div className="liens">{b.liens.map(l => <Entrer key={l.label} lien={l} onNavigate={onNavigate} />)}</div>}
          </section>
        ))}
      </div>
      <PiedDePage onNavigate={onNavigate} />
    </main>
  )
}
