import React, { useEffect, useRef } from 'react'
import { calme } from '../lib/transition.js'

/* Dessins animés de l'accueil. Ils ne tournent que lorsqu'ils sont à l'écran. */

function useToile(dessiner) {
  const ref = useRef(null)
  useEffect(() => {
    const toile = ref.current
    const ctx = toile.getContext('2d')
    let w = 0, h = 0, visible = false, image = 0
    const taille = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      w = toile.clientWidth; h = toile.clientHeight
      toile.width = w * d; toile.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      dessiner(ctx, w, h, performance.now() / 1000, toile)
    }
    const boucle = t => {
      dessiner(ctx, w, h, t / 1000, toile)
      image = visible ? requestAnimationFrame(boucle) : 0
    }
    const vue = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !calme()
      if (visible && !image) image = requestAnimationFrame(boucle)
    })
    const mesure = new ResizeObserver(taille)
    mesure.observe(toile); vue.observe(toile)
    return () => { visible = false; cancelAnimationFrame(image); vue.disconnect(); mesure.disconnect() }
  }, [])
  return ref
}

// Luna'FM : ondes hexagonales qui partent du « FM » du logo
const ondes = (x, w, h, t, toile) => {
  const logo = toile.parentElement.querySelector('img')
  const cx = logo.offsetLeft + logo.offsetWidth * 0.9135
  const cy = logo.offsetTop + logo.offsetHeight / 2
  const u = logo.offsetHeight || 80
  const n = Math.ceil(Math.hypot(w, h) / (u * 1.05))
  x.clearRect(0, 0, w, h)
  for (let k = 0; k <= n; k++) {
    const r = u * 0.75 + ((k + t * 0.45) % (n + 1)) * u * 1.05
    x.strokeStyle = `rgba(150,170,255,${0.75 * Math.max(0, 1 - r / (n * u * 1.1)) + 0.06})`
    x.lineWidth = u * (0.12 + 0.05 * Math.sin(t * 5.4 - k * 0.9))
    x.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3
      x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
    x.closePath(); x.stroke()
  }
}
export const Ondes = () => <canvas ref={useToile(ondes)} aria-hidden="true" />

// Hymne : faisceau de lignes, son amplitude suit l'arrivée de la section (--e)
const cordes = (x, w, h, t, toile) => {
  const e = parseFloat(toile.parentElement.style.getPropertyValue('--e') || 1)
  const force = 0.15 + 0.85 * e * e
  x.clearRect(0, 0, w, h)
  for (let k = 0; k < 9; k++) {
    x.strokeStyle = `hsl(${232 + k * 11} 100% 72% / .85)`
    x.lineWidth = Math.max(2.5, w / 480)
    x.beginPath()
    for (let i = 0; i <= 90; i++) {
      const p = i / 90
      x.lineTo(p * w, h * 0.52 + force * (Math.sin(p * 6.2 + t * 0.9 + k * 0.34) * h * 0.15 * Math.sin(p * 2.83 + 0.3) + Math.sin(p * 11 - t * 0.7 + k * 0.2) * h * 0.05))
    }
    x.stroke()
  }
}
export const Cordes = () => <canvas ref={useToile(cordes)} aria-hidden="true" />

// Minecraft : un terrain de blocs qui monte, bloc par bloc, au rythme du défilement
export function dessinerBlocs(toile, avance) {
  const d = Math.min(devicePixelRatio || 1, 2)
  const w = toile.clientWidth, h = toile.clientHeight
  if (toile.width !== Math.round(w * d)) { toile.width = Math.round(w * d); toile.height = Math.round(h * d) }
  const x = toile.getContext('2d')
  x.setTransform(d, 0, 0, d, 0, 0)
  x.clearRect(0, 0, w, h)
  const n = Math.round(w / Math.max(28, w / 36)), s = w / n, rangs = Math.floor(h / s)
  const hasard = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + 4.2) * 43758.5453; return v - Math.floor(v) }
  const bloc = (i, j, couleur) => {
    // bords arrondis au pixel : aucun joint visible entre deux blocs
    const gauche = Math.round(i * s), droite = Math.round((i + 1) * s)
    const haut = Math.round(h - (j + 1) * s), bas = Math.round(h - j * s) + (j ? 0 : 2)
    x.fillStyle = couleur
    x.fillRect(gauche, haut, droite - gauche, bas - haut)
  }
  for (let i = 0; i < n; i++) {
    const relief = 0.42 + 0.22 * Math.sin(i * 0.42 + 1) + 0.14 * Math.sin(i * 1.13) + 0.22 * hasard(i, 0)
    const haut = Math.round(relief * rangs * avance)
    for (let j = 0; j < haut; j++) {
      const t = hasard(i, j + 1)
      bloc(i, j, j === haut - 1 ? '#2BC46E' : t > 0.86 ? '#127542' : t > 0.74 ? '#1A9656' : '#15864B')
    }
  }
}
