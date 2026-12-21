import React, { useEffect } from 'react'
import { Etoile, PiedDePage, Titre } from '../components/Commun.jsx'
import { PROJETS } from './charte-donnees.js'
import '../charte.css'

/* Charte graphique de chaque projet. À l'écran : une seule page, un projet après l'autre.
   Avec ?pdf=lunafm : seulement ce projet, une planche par page A4, pour fabriquer le PDF. */

const lumineux = hex => { const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, n >> 8 & 255, n & 255]; return (r * 299 + g * 587 + b * 114) / 1000 > 150 }

function Logo({ logo, encre, style }) {
  if (logo.masque) return <span className="logo-masque" role="img" aria-label="Logo" style={{ '--src': `url(${logo.image})`, aspectRatio: logo.ratio, background: encre, ...style }} />
  return <img className={logo.carre ? 'logo-carre' : 'logo-img'} src={logo.image} alt="Logo" style={style} />
}

// Les ondes de Luna'FM : des hexagones en contour, pointe en haut, autour d'un même centre
function Ondes({ trait = '#96AAFF', n = 9 }) {
  const pts = r => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return `${(200 + r * Math.cos(a)).toFixed(1)},${(200 + r * Math.sin(a)).toFixed(1)}` }).join(' ')
  return (
    <svg className="ondes" viewBox="0 0 400 400" aria-hidden="true">
      {Array.from({ length: n }, (_, k) => <polygon key={k} points={pts(26 + k * 24)} fill="none" stroke={trait} strokeWidth="5" opacity={Math.max(.15, 1 - k / n)} />)}
      <polygon points={pts(17)} fill="#fff" />
    </svg>
  )
}

function Element({ p }) {
  if (p.element === 'etoile') return (
    <div className="demo demo-etoiles" style={{ background: p.fond, color: '#fff' }}>
      <Etoile style={{ width: '46%', left: '40%', top: '14%' }} /><Etoile style={{ width: '14%', left: '18%', top: '22%' }} /><Etoile style={{ width: '8%', left: '28%', top: '66%' }} />
    </div>
  )
  if (p.element === 'ondes') return <div className="demo" style={{ background: p.fond }}><Ondes /></div>
  if (p.element === 'duos') return (
    <div className="demo demo-duos">
      {p.couleursProjets.slice(0, 4).map(c => <div key={c.nom} style={{ background: c.hex }}><Logo logo={p.logo} encre={c.encre} style={{ width: '80%' }} /></div>)}
    </div>
  )
  return (
    <div className="demo demo-ent">
      <div className="ent-tete" style={{ background: p.degrade }}><b>Bonjour Lou</b><span>Lundi 5 janvier</span></div>
      <div className="ent-carte"><small>Prochain cours</small><b>Histoire</b><span>10 h, salle B12</span></div>
      <div className="ent-ligne"><div className="ent-carte"><small>Moyenne</small><b style={{ color: '#7EE0A8' }}>15,4</b></div><div className="ent-carte"><small>Absences</small><b style={{ color: '#FF8A8A' }}>1</b></div></div>
    </div>
  )
}

const Planche = ({ p, titre, children, className = '' }) => (
  <section className={`planche ${className}`} style={{ '--fond': p.fond, '--encre': p.encre, '--accent': p.accent, '--doux': p.doux }}>
    {titre && <h3 className="planche-titre">{titre}<span>{p.nom}</span></h3>}
    {children}
  </section>
)

function Projet({ p, pdf }) {
  const L = p.logo
  return (
    <article id={p.id} className={`projet projet-${p.id}`}>
      <Planche p={p} className="couverture">
        {p.element === 'ondes' && <div className="couverture-ondes"><Ondes n={14} /></div>}
        {p.element === 'etoile' && <Etoile className="scintille" style={{ width: '16vw', right: '8vw', top: '12%' }} />}
        <p className="sur-titre">Charte graphique</p>
        <h2 className="titre">{p.nom}</h2>
        <div className="idee">{p.idee.map(t => <p key={t}>{t}</p>)}</div>
        {!pdf && <a className="btn" href={`/charte/${p.id}.pdf`} download>Télécharger le PDF</a>}
      </Planche>

      <Planche p={p} titre="Le logo">
        <p className="chapeau">{L.sens}</p>
        <div className="versions">
          {L.versions.map(v => (
            <figure key={v.nom}><div className="cadre" style={{ background: v.fond }}><Logo logo={L} encre={v.encre} /></div><figcaption>{v.nom}</figcaption></figure>
          ))}
          {L.icone && <figure><div className="cadre" style={{ background: p.fond }}><img className="logo-carre" src={L.icone.image} alt="Icône" /></div><figcaption>{L.icone.nom}</figcaption></figure>}
        </div>
        <ul className="regles">{L.regles.map(r => <li key={r}>{r}</li>)}</ul>
      </Planche>

      <Planche p={p} titre="Les couleurs">
        <div className="nuancier">
          {p.couleurs.map(c => (
            <div className="teinte" key={c.hex + c.nom}>
              <div className="pastille" style={{ background: c.hex, color: lumineux(c.hex) ? '#000049' : '#fff' }}>{c.hex}</div>
              <b>{c.nom}</b><span>{c.role}</span>
            </div>
          ))}
        </div>
        {p.degrade && <div className="degrade" style={{ background: p.degrade }}><span>Le dégradé des en-têtes : #000044, #0A1590, #3346FF</span></div>}
        {p.couleursProjets && <>
          <h4>{p.titreProjets || 'La couleur de chaque projet sur lunaverse.fr'}</h4>
          <div className="duos">
            {p.couleursProjets.map(c => (
              <div key={c.nom} className="duo" style={{ background: c.sur || c.hex, color: c.encre, boxShadow: c.sur ? `inset 0 0 0 10px ${c.hex}` : undefined }}>
                <b style={{ color: c.sur ? c.hex : c.encre }}>{c.nom}</b><span style={{ color: c.sur ? '#fff' : c.encre }}>{c.hex}{!c.sur && c.encre !== '#FFFFFF' ? ` / ${c.encre}` : ''}</span>
              </div>
            ))}
          </div>
        </>}
      </Planche>

      <Planche p={p} titre="Les polices">
        <div className="polices">
          {p.polices.map(f => (
            <div className="police" key={f.nom}>
              <p className="specimen" style={{ fontFamily: `'${f.famille}', sans-serif`, fontWeight: f.poids, letterSpacing: f.famille === 'Suprapower SE' ? '-.02em' : 0 }}>{f.exemple}</p>
              <p className="alphabet" style={{ fontFamily: `'${f.famille}', sans-serif`, fontWeight: f.poids }}>Aa Bb Cc Éé Àà 0123456789 ’ « » !?</p>
              <b>{f.nom}</b><span>{f.role}</span>
            </div>
          ))}
        </div>
      </Planche>

      <Planche p={p} titre="Les éléments">
        <div className="deux-colonnes">
          <Element p={p} />
          <ul className="regles">{p.elements.map(e => <li key={e}>{e}</li>)}</ul>
        </div>
      </Planche>

      {p.pochettes && (
        <Planche p={p} titre="Les pochettes d’émission">
          <div className="deux-colonnes">
            <div className="pochettes">{p.pochettes.images.map(i => <img key={i} src={i} alt="" />)}</div>
            <ul className="regles">{p.pochettes.regles.map(e => <li key={e}>{e}</li>)}</ul>
          </div>
          <div className="pochettes-sons">{['jingles', 'bumpers', 'effets', 'musique'].map(n => <figure key={n}><img src={`/charte/${n}.jpg`} alt="" /><figcaption>{{ jingles: 'Jingles', bumpers: 'Bumpers', effets: 'Effets', musique: 'Musique' }[n]}</figcaption></figure>)}</div>
        </Planche>
      )}

      {p.banniere && (
        <Planche p={p} titre="Les bannières de programme">
          <div className="deux-colonnes">
            <div className="banniere" aria-label="Schéma d’une bannière">
              <span className="affiche">Affiche officielle du film</span>
              <Logo logo={p.logo} encre="#fff" style={{ position: 'absolute', right: '15%', top: '7%', width: '20%' }} />
              <span className="onglet">LEprogramme</span>
              <b className="horaire">DE 20H00 À 21H25</b>
            </div>
            <ul className="regles">{p.banniere.map(e => <li key={e}>{e}</li>)}</ul>
          </div>
        </Planche>
      )}

      <Planche p={p} titre="Mise en page">
        <ul className="regles large">{p.miseEnPage.map(e => <li key={e}>{e}</li>)}</ul>
        <div className="interdits">
          {[['Déformer', { transform: 'scaleX(1.45)' }], ['Pencher', { transform: 'rotate(-12deg)' }], ['Changer les couleurs', { filter: 'hue-rotate(150deg) saturate(3)' }]].map(([n, st]) => (
            <figure key={n}><div className="cadre" style={{ background: p.fond }}><div style={{ width: '62%', ...st }}><Logo logo={L} encre={n === 'Changer les couleurs' ? '#FF3B7F' : L.versions[0].encre} style={{ width: '100%' }} /></div><span className="croix" aria-hidden="true" /></div><figcaption>À éviter : {n.toLowerCase()}</figcaption></figure>
          ))}
        </div>
      </Planche>

      <Planche p={p} titre="À faire, à éviter" className="regles-finales">
        <div className="faire-eviter">
          <div><h4>À faire</h4><ul>{p.faire.map(e => <li key={e}>{e}</li>)}</ul></div>
          <div><h4>À éviter</h4><ul>{p.eviter.map(e => <li key={e}>{e}</li>)}</ul></div>
        </div>
        <div className="fichiers">
          {!pdf && <a className="btn" href={`/charte/${p.id}.pdf`} download>Le PDF de la charte</a>}
          {p.fichiers.map(f => <a key={f.href} className="lien" href={pdf ? `https://lunaverse.fr${f.href}` : f.href} download>{f.nom}</a>)}
          {pdf && <a className="adresse" href="https://lunaverse.fr/charte">Tous les fichiers : lunaverse.fr/charte</a>}
        </div>
      </Planche>
    </article>
  )
}

export default function Charte({ onNavigate }) {
  const pdf = new URLSearchParams(location.search).get('pdf'), seul = PROJETS.find(p => p.id === pdf)
  useEffect(() => { document.title = seul ? `Charte graphique ${seul.nom}` : 'Charte graphique, LunaVerse'; document.body.classList.toggle('impression', !!seul) }, [seul])
  if (seul) return <main className="charte en-pdf"><Projet p={seul} pdf /></main>
  return (
    <main className="page-pleine charte entree">
      <header className="entete">
        <Etoile className="scintille" style={{ width: '11vw', right: '8vw', top: '18vh' }} />
        <Titre as="h1" lignes={['Charte', 'graphique']} />
        <div className="apres">
          <p className="txt">Les règles pour que chaque projet de LunaVerse garde son allure : logos, couleurs, polices, éléments, et ce qu’il ne faut pas faire. Chaque charte existe aussi en PDF.</p>
          <nav className="tuiles" aria-label="Projets">
            {PROJETS.map(p => (
              <a key={p.id} href={`#${p.id}`} style={{ background: p.fond, color: p.encre }}><b>{p.nom}</b><span>Voir la charte</span></a>
            ))}
          </nav>
        </div>
      </header>
      {PROJETS.map(p => <Projet key={p.id} p={p} />)}
      <PiedDePage onNavigate={onNavigate} />
    </main>
  )
}
