import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// O front chama a API em /api e o Vite repassa para o backend.
// Assim só a porta do front precisa ser acessível (ex.: GitHub Codespaces).
const proxy = {
  '/api': {
    target: process.env.API_PROXY_TARGET ?? 'http://localhost:3333',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api/, ''),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy,
    // Endereços públicos de portas encaminhadas pelo Codespaces
    allowedHosts: ['.app.github.dev'],
  },
  preview: {
    host: true,
    proxy,
    allowedHosts: ['.app.github.dev'],
  },
})
