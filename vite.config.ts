import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Same chunk groups as the template, but matched by path so shared deps (e.g. react-dom's `scheduler`)
// are not pulled into the r3f chunk. That keeps three + r3f out of the entry: they load only with the hero canvas.
const groups: [string, string[]][] = [
  ['react', ['/node_modules/react/', '/node_modules/react-dom/', '/node_modules/scheduler/', '/node_modules/react-router/', '/node_modules/react-router-dom/', '/node_modules/cookie/', '/node_modules/set-cookie-parser/']],
  ['three', ['/node_modules/three/']],
  ['r3f', ['/node_modules/@react-three/', '/node_modules/three-stdlib/', '/node_modules/maath/', '/node_modules/camera-controls/', '/node_modules/@monogrid/', '/node_modules/troika-', '/node_modules/meshline/', '/node_modules/stats-gl/', '/node_modules/three-mesh-bvh/']],
  ['gsap', ['/node_modules/gsap/']],
  ['motion', ['/node_modules/motion/', '/node_modules/framer-motion/', '/node_modules/motion-dom/', '/node_modules/motion-utils/', '/node_modules/lenis/']],
]

// GitHub Pages serves the site from /<repo>/: the deploy workflow sets PAGES_BASE_PATH (e.g. /ProFlow-Plumbing).
export default defineConfig(({ mode }) => ({
  base: (loadEnv(mode, '.', '').PAGES_BASE_PATH ?? '') + '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5313, strictPort: true },
  preview: { port: 5313, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const p = id.replace(/\\/g, '/')
          // Rollup/Vite helpers (preload helper, commonjs helpers) go with React, which every page needs anyway.
          if (p.startsWith('\0') || p.includes('vite/preload-helper')) return 'react'
          for (const [name, needles] of groups) if (needles.some((n) => p.includes(n))) return name
          return undefined
        },
      },
    },
  },
}))
