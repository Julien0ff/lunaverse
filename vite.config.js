import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Musiques de fond : il suffit de déposer les fichiers dans public/music
const dossier = new URL('./public/music/', import.meta.url)
const musiques = existsSync(dossier) ? readdirSync(dossier).filter(f => /\.(mp3|m4a|ogg)$/i.test(f)).sort() : []

export default defineConfig({
  define: { __MUSIQUES__: JSON.stringify(musiques) },
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api/discord': {
        target: 'https://discord.com/api/v10',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/discord/, ''),
      }
    }
  }
})
