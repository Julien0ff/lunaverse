import React, { useEffect, useRef } from 'react'
import { redirectToDiscordLogin } from '../lib/discord.js'
import { DiscordIcon } from './Commun.jsx'

export default function LoginModal({ onClose }) {
  const bouton = useRef(null)
  useEffect(() => {
    const avant = document.activeElement
    const echap = e => e.key === 'Escape' && onClose()
    bouton.current.focus({ preventScroll: true })
    addEventListener('keydown', echap)
    return () => { removeEventListener('keydown', echap); avant?.focus?.({ preventScroll: true }) }
  }, [])

  return (
    <div className="voile" onClick={onClose}>
      <div className="fenetre" role="dialog" aria-modal="true" aria-labelledby="titre-connexion" onClick={e => e.stopPropagation()}>
        <button className="rond" onClick={onClose} aria-label="Fermer">✕</button>
        <h2 id="titre-connexion">Ouvre le portail</h2>
        <p>Connecte-toi avec Discord pour retrouver l’ENT, Pronote et tous les projets LunaVerse.</p>
        <button className="btn" ref={bouton} onClick={redirectToDiscordLogin}><DiscordIcon />Continuer avec Discord</button>
        <p className="info">Discord nous donne ton pseudo, ta photo et tes rôles sur le serveur.</p>
      </div>
    </div>
  )
}
