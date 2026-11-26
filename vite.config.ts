import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const API_TARGET = 'http://localhost:8080'

/**
 * Proxy de desarrollo: reenvía SOLO las peticiones de datos (XHR/fetch, p.ej.
 * Accept: application/json) al backend. Las navegaciones de documento
 * (Accept: text/html) a rutas de la SPA como /products, /cart u /orders se
 * sirven como index.html para que React Router las maneje; de lo contrario una
 * recarga mostraría el JSON crudo del backend.
 */
const apiProxy = {
  target: API_TARGET,
  changeOrigin: true,
  bypass: (req: { headers: Record<string, string | string[] | undefined> }) => {
    const accept = String(req.headers.accept ?? '')
    return accept.includes('text/html') ? '/index.html' : undefined
  },
}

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
    // context-path) evitando CORS.
    proxy: {
      '/auth': apiProxy,
      '/products': apiProxy,
      '/categories': apiProxy,
      '/cart': apiProxy,
      '/orders': apiProxy,
      '/addresses': apiProxy,
      '/users': apiProxy,
      '/inventories': apiProxy,
    },
  },
})