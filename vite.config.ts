import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxy = {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
  },
} as const

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { ...apiProxy },
  },
  /** Même proxy qu’en dev : `vite preview` sans ceci ne transmet pas /api vers Quarkus. */
  preview: {
    port: 4173,
    proxy: { ...apiProxy },
  },
})
