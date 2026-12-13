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
  let dernier = { quand: 0, force: 0, sens: 0 }, cumul = 0
  let lecture = null, finLecture = 0, sensEnCours = 0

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

  const arreter = () => { cancelAnimationFrame(image); image = 0; lecture = null }

  const aller = y => {
    arreter()
    const depart = scrollY, debut = performance.now()
    sensEnCours = Math.sign(y - depart)
    if (calme() || Math.abs(y - depart) < 2) { scrollTo(0, y); return }
    const pas = t => {
      const p = Math.min(1, Math.max(0, (t - debut) / DUREE))
      scrollTo(0, depart + (y - depart) * fluide(p))
      image = p < 1 ? requestAnimationFrame(pas) : 0
    }
    image = requestAnimationFrame(pas)
  }

  // Lecture d'un écran plus haut que la fenêtre : la page glisse vers la position visée
  const lire = y => {
    if (calme()) { scrollTo(0, y); return }
    if (lecture !== null) { lecture = y; return }
    arreter()
    lecture = y
    let place = scrollY, avant = performance.now()
    const pas = t => {
      place += (lecture - place) * (1 - Math.exp(-Math.min(50, Math.max(0, t - avant)) / 85))
      avant = t
      const fini = Math.abs(lecture - place) < 0.6
      scrollTo(0, fini ? lecture : place)
      if (fini) { image = 0; lecture = null; finLecture = t } else image = requestAnimationFrame(pas)
    }
    image = requestAnimationFrame(pas)
  }

  // Dans ce sens : soit il reste à lire jusqu'à « bord », soit on passe à « arret »
  const suivant = sens => {
    const liste = ecrans(), y = lecture ?? scrollY
    const ici = liste.findLast(e => e.haut <= y + 2) || liste[0]
    const bord = sens > 0 ? ici.bas : ici.haut
    if (y <= ici.bas + 2 && (bord - y) * sens > 2) return { bord, y }
    return { arret: sens > 0 ? liste.find(e => e.haut > y + 2)?.haut : liste.findLast(e => e.haut < y - 2)?.bas }
  }

  const molette = ev => {
    if (!actif() || ev.ctrlKey || !ev.deltaY) return
    ev.preventDefault()
    const d = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? innerHeight : 1)
    const force = Math.abs(d), sens = Math.sign(d), t = performance.now()
    // Après un geste, le pavé tactile envoie encore une traîne qui faiblit : on l'ignore
    const pause = t - dernier.quand > 140, demiTour = sens !== dernier.sens
    const nouveau = pause || demiTour || force > dernier.force * 1.4 || (force >= 90 && force === dernier.force)
    if (pause || demiTour) cumul = 0
    dernier = { quand: t, force, sens }

    // Pendant un passage, seul un demi-tour est écouté
    if (image && lecture === null && sens === sensEnCours) return
    const { bord, y, arret } = suivant(sens)
    if (bord !== undefined) { lire(sens > 0 ? Math.min(bord, y + d) : Math.max(bord, y + d)); return }
    if (lecture !== null || t - finLecture < 260) return // arrivé au bord : petite pause avant de quitter l'écran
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
    ev.preventDefault()
    if (image && lecture === null && sens === sensEnCours) return
    const { bord, y, arret } = suivant(sens)
    const d = sens * (ev.key.startsWith('Arrow') ? 120 : innerHeight * 0.8)
    if (bord !== undefined) lire(sens > 0 ? Math.min(bord, y + d) : Math.max(bord, y + d))
    else if (arret !== undefined) aller(arret)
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
  const poser = () => { doigt = true; arreter() }
  const lever = ev => { doigt = ev.touches.length > 0; recaler() }

  addEventListener('wheel', molette, { passive: false })
  addEventListener('keydown', clavier)
  addEventListener('scroll', recaler, { passive: true })
  addEventListener('resize', recaler)
  addEventListener('touchstart', poser, { passive: true })
  addEventListener('touchend', lever); addEventListener('touchcancel', lever)
  return () => {
    arreter(); clearTimeout(repos)
    removeEventListener('wheel', molette); removeEventListener('keydown', clavier)
    removeEventListener('scroll', recaler); removeEventListener('resize', recaler)
    removeEventListener('touchstart', poser)
    removeEventListener('touchend', lever); removeEventListener('touchcancel', lever)
  }
}
