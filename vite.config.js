import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Content Security Policy (CSP).
 * GitHub Pages no permite configurar cabeceras HTTP, así que la añadimos como
 * etiqueta <meta>. Solo se inyecta en la compilación de producción porque el
 * servidor de desarrollo de Vite necesita scripts y estilos en línea para la
 * recarga en caliente (HMR).
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://formspree.io",
  "form-action 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ')

function contentSecurityPolicy() {
  return {
    name: 'mis-reyes-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend',
      },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages publica el proyecto en https://USUARIO.github.io/MisReyes/,
  // por eso todas las rutas deben empezar por /MisReyes/.
  base: '/MisReyes/',
  plugins: [react(), contentSecurityPolicy()],
  build: {
    // No incrustamos recursos como data: URI (la CSP solo permite fuentes propias).
    assetsInlineLimit: 0,
  },
})
