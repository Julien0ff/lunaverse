import React, { useCallback, useEffect, useRef, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../lib/firebase.js'
import { Etoile, PiedDePage, Titre } from '../components/Commun.jsx'

/* Administration : fiches de l'équipe et avis des membres, enregistrés dans Firebase */

const SANS_DESCRIPTION = 'Aucune description pour le moment.'
const NOMS = { 'H. Administration': 'Haute administration' }
const AVATAR = 'https://cdn.discordapp.com/embed/avatars/0.png'
const AVIS_VIDE = { discordId: '', authorName: '', authorRole: '', authorAvatar: '', content: '' }

const roleLisible = role => (role || 'Membre').replace(/^[・\s]+/, '')
const jour = date => (date ? new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '')
const lireApi = async url => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} : ${res.status}`)
  return res.json()
}
const raison = e => (e.code === 'permission-denied'
  ? 'La base de données a refusé : ses règles d’accès bloquent cette action.'
  : `Ça n’a pas marché (${e.message}). Réessaie.`)

function Champ({ label, aide, long, ...props }) {
  const Balise = long ? 'textarea' : 'input'
  return <label className="champ"><span>{label}{aide && <small>{aide}</small>}</span><Balise {...props} /></label>
}

function Fiche({ membre, donnees, onFermer, onEnregistre }) {
  const [form, setForm] = useState({
    description: donnees?.description ?? (membre.description === SANS_DESCRIPTION ? '' : membre.description || ''),
    role: donnees?.role || '',
    roleColor: donnees?.roleColor || '',
  })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const fenetre = useRef(null)
  const changer = cle => e => setForm(f => ({ ...f, [cle]: e.target.value }))

  useEffect(() => {
    const el = fenetre.current
    el.showModal()
    el.querySelector('textarea').focus()
    return () => el.close()
  }, [])

  const enregistrer = async e => {
    e.preventDefault()
    setEnvoi(true); setErreur('')
    try {
      // merge : seule cette fiche est modifiée, les autres ne bougent pas
      await setDoc(doc(db, 'team', 'data'), { [membre.id]: form }, { merge: true })
      onEnregistre(membre, form)
    } catch (err) {
      console.error(err)
      setErreur(raison(err)); setEnvoi(false)
    }
  }

  return (
    <dialog className="fenetre fiche" ref={fenetre} aria-labelledby="titre-fiche" onCancel={e => { e.preventDefault(); onFermer() }} onMouseDown={e => e.target === fenetre.current && onFermer()}>
      <form onSubmit={enregistrer}>
        <button type="button" className="rond" onClick={onFermer} aria-label="Fermer">✕</button>
        <h2 id="titre-fiche">{membre.name}</h2>
        <Champ label="Description" long rows={4} value={form.description} onChange={changer('description')} />
        <div className="deux">
          <Champ label="Rôle affiché" aide="Vide : rôle Discord" value={form.role} onChange={changer('role')} placeholder={roleLisible(membre.role)} />
          <Champ label="Couleur" aide="Vide : couleur Discord" value={form.roleColor} onChange={changer('roleColor')} placeholder={membre.roleColor || '#5C7CFF'} pattern="#[0-9a-fA-F]{6}" title="Une couleur comme #5C7CFF" style={{ '--pastille': form.roleColor || membre.roleColor }} />
        </div>
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
        <button className="btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </dialog>
  )
}

function Equipe({ equipe, onModifier }) {
  const groupes = new Map()
  for (const m of equipe) {
    const role = m.role || 'Staff'
    groupes.set(role, [...(groupes.get(role) || []), m])
  }
  if (!equipe.length) return <p className="message-page">Discord n’a renvoyé aucun membre de l’équipe. Recharge la page pour réessayer.</p>
  return [...groupes].map(([role, membres]) => (
    <section className="groupe vu" key={role}>
      <h2>{NOMS[role] || role}</h2>
      <ul className="membres">
        {membres.map(m => {
          const vide = !m.description || m.description === SANS_DESCRIPTION
          return (
            <li key={m.id}>
              <button className="membre modifiable" style={{ '--couleur': m.roleColor }} onClick={() => onModifier(m)} aria-label={`Modifier la fiche de ${m.name}`}>
                <span className="portrait"><img src={m.avatarUrl || AVATAR} alt="" loading="lazy" /></span>
                <span><b>{m.name}</b><span className={vide ? 'a-ecrire' : 'extrait'}>{vide ? 'Description à écrire' : m.description}</span></span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  ))
}

function Avis({ avis, onAjoute, onSupprime }) {
  const [nouveau, setNouveau] = useState(AVIS_VIDE)
  const [ouvert, setOuvert] = useState(false)
  const [occupe, setOccupe] = useState('') // recherche, envoi, ou id de l'avis supprimé
  const [erreur, setErreur] = useState('')
  const [aConfirmer, setAConfirmer] = useState(null)
  const changer = cle => e => setNouveau(n => ({ ...n, [cle]: e.target.value }))

  const chercher = async e => {
    e.preventDefault()
    setOccupe('recherche'); setErreur('')
    try {
      const d = await lireApi(`/api/discord-user?id=${encodeURIComponent(nouveau.discordId.trim())}`)
      setNouveau(n => ({
        ...n,
        authorName: d.global_name || d.username,
        authorRole: d.highestRoleName || 'Membre',
        authorAvatar: d.avatar ? `https://cdn.discordapp.com/avatars/${d.id}/${d.avatar}.webp?size=256` : '',
      }))
    } catch (err) {
      console.error(err)
      setErreur('Aucun membre trouvé avec cet ID. Vérifie-le, ou remplis les cases à la main.')
    }
    setOuvert(true); setOccupe('')
  }

  const publier = async e => {
    e.preventDefault()
    setOccupe('envoi'); setErreur('')
    const fiche = {
      discordId: nouveau.discordId.trim(),
      authorName: nouveau.authorName.trim(),
      authorRole: nouveau.authorRole.trim() || 'Membre',
      authorAvatar: nouveau.authorAvatar.trim() || AVATAR,
      content: nouveau.content.trim(),
      createdAt: Date.now(),
    }
    try {
      const ref = await addDoc(collection(db, 'avis'), fiche)
      onAjoute({ id: ref.id, ...fiche })
      setNouveau(AVIS_VIDE); setOuvert(false)
    } catch (err) {
      console.error(err)
      setErreur(raison(err))
    }
    setOccupe('')
  }

  const supprimer = async a => {
    setOccupe(a.id); setErreur('')
    try {
      await deleteDoc(doc(db, 'avis', a.id))
      onSupprime(a)
    } catch (err) {
      console.error(err)
      setErreur(raison(err))
    }
    setAConfirmer(null); setOccupe('')
  }

  return (
    <>
      <section className="groupe vu">
        <h2>Ajouter un avis</h2>
        <div className="formulaire">
          <form className="recherche" onSubmit={chercher}>
            <Champ label="ID Discord du membre" inputMode="numeric" pattern="\s*\d{17,20}\s*" title="Une suite de 17 à 20 chiffres" required value={nouveau.discordId} onChange={changer('discordId')} placeholder="123456789012345678" />
            <button className="btn" disabled={!!occupe}>{occupe === 'recherche' ? 'Recherche…' : 'Chercher'}</button>
          </form>
          {!ouvert && <button className="texte" onClick={() => setOuvert(true)}>Remplir à la main</button>}
          {ouvert && (
            <form className="suite" onSubmit={publier}>
              <div className="deux">
                <Champ label="Pseudo" required value={nouveau.authorName} onChange={changer('authorName')} />
                <Champ label="Rôle affiché" value={nouveau.authorRole} onChange={changer('authorRole')} placeholder="Membre" />
              </div>
              <Champ label="Avis" long rows={4} required value={nouveau.content} onChange={changer('content')} />
              <Champ label="Lien de la photo" aide="Facultatif" type="url" value={nouveau.authorAvatar} onChange={changer('authorAvatar')} />
              {nouveau.authorName && (
                <div className="apercu">
                  <img src={nouveau.authorAvatar || AVATAR} alt="" />
                  <div><b>{nouveau.authorName}</b> <small>{roleLisible(nouveau.authorRole)}</small><p>{nouveau.content || 'L’avis s’affichera ici.'}</p></div>
                </div>
              )}
              <button className="btn" disabled={!!occupe}>{occupe === 'envoi' ? 'Publication…' : 'Publier l’avis'}</button>
            </form>
          )}
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
        </div>
      </section>

      <section className="groupe vu">
        <h2>{avis.length} avis en ligne</h2>
        <ul className="liste-avis">
          {avis.map(a => (
            <li className="apercu" key={a.id}>
              <img src={a.authorAvatar || AVATAR} alt="" loading="lazy" />
              <div><b>{a.authorName}</b> <small>{roleLisible(a.authorRole)}{a.createdAt ? `, ${jour(a.createdAt)}` : ''}</small><p>{a.content}</p></div>
              <div className="retrait">
                {aConfirmer === a.id ? (
                  <>
                    <button className="btn danger" autoFocus disabled={!!occupe} onClick={() => supprimer(a)}>{occupe === a.id ? 'Suppression…' : 'Oui, supprimer'}</button>
                    <button className="texte" onClick={() => setAConfirmer(null)}>Garder</button>
                  </>
                ) : <button className="texte" onClick={() => setAConfirmer(a.id)} aria-label={`Supprimer l’avis de ${a.authorName}`}>Supprimer</button>}
              </div>
            </li>
          ))}
          {!avis.length && <li>Aucun avis pour le moment.</li>}
        </ul>
      </section>
    </>
  )
}

export default function AdminTeam({ onNavigate }) {
  const [onglet, setOnglet] = useState('equipe')
  const [equipe, setEquipe] = useState(null)
  const [avis, setAvis] = useState(null)
  const [fiches, setFiches] = useState({})
  const [membre, setMembre] = useState(null)
  const [pannes, setPannes] = useState({})
  const [info, setInfo] = useState('')

  // Chaque source se charge à part : si l'une tombe, l'autre reste utilisable
  useEffect(() => {
    const panne = cle => err => { console.error(err); setPannes(p => ({ ...p, [cle]: true })) }
    lireApi('/api/team').then(setEquipe).catch(panne('equipe'))
    lireApi('/api/avis').then(setAvis).catch(panne('avis'))
    getDoc(doc(db, 'team', 'data')).then(s => s.exists() && setFiches(s.data())).catch(console.error)
  }, [])

  useEffect(() => {
    if (!info) return
    const t = setTimeout(() => setInfo(''), 4000)
    return () => clearTimeout(t)
  }, [info])

  const fermer = useCallback(() => setMembre(null), [])
  const ficheEnregistree = (m, form) => {
    setFiches(f => ({ ...f, [m.id]: { ...f[m.id], ...form } }))
    setEquipe(l => l.map(x => (x.id === m.id ? { ...x, description: form.description, role: form.role || x.role, roleColor: form.roleColor || x.roleColor } : x)))
    setMembre(null)
    setInfo(`Fiche de ${m.name} enregistrée`)
  }

  const donnees = onglet === 'equipe' ? equipe : avis
  return (
    <main className="page-pleine entree admin">
      <header className="entete">
        <Etoile className="scintille" style={{ width: '10vw', right: '7vw', top: '19vh' }} />
        <Titre as="h1" lignes={['L’équipe', 'et les avis']} />
        <div className="onglets apres" role="group" aria-label="Que veux-tu gérer ?">
          <button aria-pressed={onglet === 'equipe'} onClick={() => setOnglet('equipe')}>L’équipe</button>
          <button aria-pressed={onglet === 'avis'} onClick={() => setOnglet('avis')}>Les avis</button>
        </div>
      </header>

      <div className="panneau" key={onglet}>
        {!donnees && (pannes[onglet]
          ? <p className="message-page">Le chargement a échoué. Recharge la page pour réessayer.</p>
          : <div className="attente" role="status" aria-label="Chargement"><Etoile /><Etoile /><Etoile /></div>)}
        {donnees && onglet === 'equipe' && <Equipe equipe={equipe} onModifier={setMembre} />}
        {donnees && onglet === 'avis' && (
          <Avis avis={avis}
            onAjoute={a => { setAvis(l => [a, ...l]); setInfo(`Avis de ${a.authorName} publié`) }}
            onSupprime={a => { setAvis(l => l.filter(x => x.id !== a.id)); setInfo(`Avis de ${a.authorName} supprimé`) }} />
        )}
      </div>

      {membre && <Fiche key={membre.id} membre={membre} donnees={fiches[membre.id]} onFermer={fermer} onEnregistre={ficheEnregistree} />}
      <p className={`info-bulle ${info ? 'la' : ''}`} role="status">{info}</p>
      <PiedDePage onNavigate={onNavigate} />
    </main>
  )
}
