import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const API_TARGET = 'http://localhost:8080'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Proxy de desarrollo: reenvía las rutas de la API al backend (raíz, sin
    // context-path) evitando CORS. Para usarlo, deja VITE_API_URL vacío en dev.
    proxy: {
      '/auth': { target: API_TARGET, changeOrigin: true },
      '/products': { target: API_TARGET, changeOrigin: true },
      '/categories': { target: API_TARGET, changeOrigin: true },
      '/cart': { target: API_TARGET, changeOrigin: true },
      '/orders': { target: API_TARGET, changeOrigin: true },
      '/addresses': { target: API_TARGET, changeOrigin: true },
      '/users': { target: API_TARGET, changeOrigin: true },
      '/inventories': { target: API_TARGET, changeOrigin: true },
    },
  },
})