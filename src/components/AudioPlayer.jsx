import React, { useEffect, useRef, useState, useCallback } from 'react'

/* ============================================================
   AudioPlayer — Global background music controller
   Plays upbeat CC0 tracks from /public/music/
   Only active on landing + team pages
   ============================================================ */

// Morceaux du domaine public (CC0), pris sur opengameart.org :
// « Funky House » d'Of Far Different Nature, « Funky Disco Beats to Boogie/Woogie to » de Fupi,
// « Rhythm Garden » de congusbongus
const TRACKS = ['/music/funky-house.mp3', '/music/funky-disco.mp3', '/music/rhythm-garden.mp3']

export default function useAudioPlayer(activePage) {
  const audioRef = useRef(null)
  const playlistRef = useRef(TRACKS)
  const indexRef = useRef(0)
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('lunaverse_volume')
    return saved !== null ? parseFloat(saved) : 0.35
  })
  const [muted, setMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  // Pages where music should play
  const shouldPlay = activePage === 'landing' || activePage === 'team' || activePage === 'our-story'

  // Create audio element once
  useEffect(() => {
    const audio = new Audio()
    audio.volume = volume
    audio.loop = false
    audioRef.current = audio

    const handleEnded = () => {
      indexRef.current = (indexRef.current + 1) % playlistRef.current.length
      audio.src = playlistRef.current[indexRef.current]
      audio.play().catch(() => { })
    }

    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('ended', handleEnded)
      audio.pause()
      audio.src = ''
    }
  }, [])

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
    }
    localStorage.setItem('lunaverse_volume', String(volume))
  }, [volume, muted])

  // Handle page transitions — play/pause based on active page
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (shouldPlay && hasInteracted) {
      if (audio.paused) {
        if (!audio.src || audio.ended) {
          audio.src = playlistRef.current[indexRef.current]
        }
        audio.play().then(() => setIsPlaying(true)).catch(() => { })
      }
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }, [shouldPlay, hasInteracted])

  // Listen for first user interaction to unlock autoplay
  useEffect(() => {
    if (hasInteracted) return

    const unlock = () => {
      setHasInteracted(true)
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }

    window.addEventListener('click', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })

    return () => {
      window.removeEventListener('click', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [hasInteracted])

  const toggleMute = useCallback(() => {
    setMuted(m => !m)
  }, [])

  const changeVolume = useCallback((v) => {
    const clamped = Math.max(0, Math.min(1, v))
    setVolume(clamped)
    if (clamped > 0 && muted) setMuted(false)
  }, [muted])

  return {
    volume,
    muted,
    isPlaying: isPlaying && shouldPlay,
    toggleMute,
    changeVolume,
    shouldPlay,
  }
}
