import { flushSync } from 'react-dom'

/* Changement de page : la nouvelle page s'ouvre dans une étoile, depuis l'endroit du clic */

export const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let origine = null
window.addEventListener('pointerdown', e => { origine = { x: e.clientX, y: e.clientY } }, { passive: true, capture: true })

// Étoile à 4 branches : 8 points, creux à 22 % du rayon
const points = (x, y, r, tour) => Array.from({ length: 9 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + tour
  const d = i % 2 ? r * 0.22 : r
  return `${x + Math.cos(a) * d}px ${y + Math.sin(a) * d}px`
}).join(',')

export function changerDePage(miseAJour) {
  if (!document.startViewTransition || calme()) return miseAJour()
  const { x, y } = origine || { x: innerWidth / 2, y: innerHeight / 2 }
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 0.2

  // Une étoile bleue passe devant, la nouvelle page s'ouvre dans son creux
  const eclat = document.createElement('div')
  eclat.className = 'eclat-page'
  const t = document.startViewTransition(() => {
    flushSync(miseAJour)
    document.body.append(eclat)
  })
  t.ready.then(() => {
    const anneau = (dehors, dedans, tour) => `polygon(evenodd, ${points(x, y, dehors, tour)}, ${points(x, y, dedans, tour)})`
    const page = (r, tour) => `polygon(${points(x, y, r, tour)})`
    const jouer = (clipPath, cible) => document.documentElement.animate(
      { clipPath, offset: [0, 0.3, 1] },
      { duration: 1050, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'both', pseudoElement: `::view-transition-new(${cible})` },
    )
    jouer([anneau(0, 0, -0.9), anneau(R * 0.16, 0, -0.5), anneau(R * 1.7, R, 0)], 'eclat')
    jouer([page(0, -0.9), page(0, -0.5), page(R, 0)], 'root')
  }).catch(() => {})
  t.finished.finally(() => eclat.remove())
}
