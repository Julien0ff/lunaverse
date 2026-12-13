/* ============================================================
   Arrêts du défilement. Sur ordinateur, un geste de molette, de pavé
   tactile ou de clavier mène à l'écran suivant, jamais entre deux.
   Un écran plus haut que la fenêtre (les avis) se lit normalement.
   Sur téléphone, la page se recale sur l'écran le plus proche quand
   le doigt est levé. Le scroll-snap du CSS ne convient pas : il revient
   en arrière à chaque fois que les animations changent la mise en page.
   ============================================================ */
import { calme } from './transition.js'

export const EMPILE = '(min-width: 900px) and (min-height: 680px)'
const DUREE = 850
const fluide = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export function poserArrets(conteneur) {
  const grand = matchMedia(EMPILE)
  let image = 0, repos = 0, doigt = false
  let dernier = { quand: 0, force: 0 }, cumul = 0

  // Places réelles des écrans : leur position affichée est faussée par l'empilement
  const ecrans = () => {
    let haut = conteneur.offsetTop
    return [...conteneur.querySelectorAll('.monde')].map(m => {
      const e = { haut, bas: haut + Math.max(0, m.offsetHeight - innerHeight) }
      haut += m.offsetHeight
      return e
    })
  }
  const libre = () => !document.querySelector('[role="dialog"]')
  const actif = () => grand.matches && libre()

  const aller = y => {
    cancelAnimationFrame(image)
    const depart = scrollY, debut = performance.now()
    if (calme() || Math.abs(y - depart) < 2) { image = 0; scrollTo(0, y); return }
    const pas = t => {
      const p = Math.min(1, Math.max(0, (t - debut) / DUREE))
      scrollTo(0, depart + (y - depart) * fluide(p))
      image = p < 1 ? requestAnimationFrame(pas) : 0
    }
    image = requestAnimationFrame(pas)
  }

  // Prochain arrêt dans ce sens ; null si l'écran en cours n'est pas lu jusqu'au bout
  const suivant = sens => {
    const liste = ecrans(), y = scrollY
    if (sens > 0) {
      const ici = liste.findLast(e => e.haut <= y + 2) || liste[0]
      if (y < ici.bas - 2) return { lecture: ici.bas }
      return { arret: liste.find(e => e.haut > y + 2)?.haut }
    }
    const ici = liste.findLast(e => e.haut <= y + 2) || liste[0]
    if (ici.bas > ici.haut && y > ici.haut + 2) return { lecture: ici.haut }
    return { arret: liste.findLast(e => e.haut < y - 2)?.bas }
  }

  const molette = ev => {
    if (!actif() || ev.ctrlKey || !ev.deltaY) return
    const d = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? innerHeight : 1)
    const force = Math.abs(d), sens = Math.sign(d), t = performance.now()
    // Après un geste, le pavé tactile envoie encore une traîne qui faiblit : on l'ignore
    const nouveau = t - dernier.quand > 140 || force > dernier.force * 1.4 || (force >= 90 && force === dernier.force)
    if (t - dernier.quand > 140) cumul = 0
    dernier = { quand: t, force }

    if (image) return ev.preventDefault()
    const { lecture, arret } = suivant(sens)
    if (lecture !== undefined) {
      if ((lecture - scrollY) * sens < force) { ev.preventDefault(); scrollTo(0, lecture) }
      return
    }
    ev.preventDefault()
    if (!nouveau && !cumul) return
    cumul += force
    if (cumul < 12 || arret === undefined) return
    cumul = 0
    aller(arret)
  }

  const clavier = ev => {
    if (!actif() || ev.ctrlKey || ev.metaKey || ev.altKey) return
    if (ev.target.closest?.('input, textarea, select, [role="slider"]')) return
    if (ev.key === ' ' && ev.target.closest?.('button, a')) return
    const sens = { ArrowDown: 1, PageDown: 1, ' ': ev.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[ev.key]
    if (!sens) return
    if (image) return ev.preventDefault()
    const { arret } = suivant(sens)
    if (arret === undefined) return
    ev.preventDefault()
    aller(arret)
  }

  // Doigt levé, barre de défilement ou fenêtre redimensionnée : on se recale sur l'écran le plus proche
  const recaler = () => {
    clearTimeout(repos)
    repos = setTimeout(() => {
      if (!libre() || image || doigt) return
      const y = scrollY, liste = ecrans()
      if (liste.some(e => y >= e.haut - 2 && y <= e.bas + 2)) return
      const points = liste.flatMap(e => [e.haut, e.bas])
      aller(points.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a)))
    }, 160)
  }
  const poser = () => { doigt = true; cancelAnimationFrame(image); image = 0 }
  const lever = ev => { doigt = ev.touches.length > 0; recaler() }

  addEventListener('wheel', molette, { passive: false })
  addEventListener('keydown', clavier)
  addEventListener('scroll', recaler, { passive: true })
  addEventListener('resize', recaler)
  addEventListener('touchstart', poser, { passive: true })
  addEventListener('touchend', lever); addEventListener('touchcancel', lever)
  return () => {
    cancelAnimationFrame(image); clearTimeout(repos)
    removeEventListener('wheel', molette); removeEventListener('keydown', clavier)
    removeEventListener('scroll', recaler); removeEventListener('resize', recaler)
    removeEventListener('touchstart', poser)
    removeEventListener('touchend', lever); removeEventListener('touchcancel', lever)
  }
}
