import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // No build, os caminhos dos arquivos são relativos: a pasta dist abre de qualquer endereço
  // (a API a serve em /retrogames.web/dist/). No desenvolvimento, continua na raiz.
  base: command === 'build' ? './' : '/',
  server: {
    port: 5173,
    // Front-end e API na mesma origem para o navegador: dispensa CORS e permite cookie SameSite=Strict.
    proxy: {
      '/api': 'http://localhost:5080',
    },
  },
}))
