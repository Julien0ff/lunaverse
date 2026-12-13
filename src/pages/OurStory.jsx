import React from 'react'
import { DISCORD_URL, DiscordIcon, Etoile, PiedDePage, Titre, Vague } from '../components/Commun.jsx'

export default function OurStory({ onNavigate }) {
  return (
    <main className="page-pleine entree">
      <Vague />
      <header className="entete">
        <Etoile className="scintille" style={{ width: '13vw', right: '7vw', top: '17vh' }} />
        <Titre as="h1" lignes={['Notre', 'histoire']} />
        <div className="apres">
          <p className="txt">On est en train de l’écrire, depuis le tout premier jour du serveur. Elle arrive bientôt sur cette page.</p>
          <a className="btn" href={DISCORD_URL}><DiscordIcon />La suivre sur Discord</a>
        </div>
      </header>
      <PiedDePage onNavigate={onNavigate} />
    </main>
  )
}
