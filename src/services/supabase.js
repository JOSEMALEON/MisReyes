/**
 * Cliente de Supabase (un único objeto compartido por toda la aplicación).
 *
 * Las variables VITE_* se leen en tiempo de COMPILACIÓN y quedan dentro del
 * JavaScript público. Por eso aquí solo se usa la clave pública (publishable /
 * anon): su seguridad depende de las políticas RLS y de la función RPC, no de
 * mantenerla oculta. La clave `service_role` jamás debe aparecer en el frontend.
 */
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** true si las variables están configuradas (en local o en GitHub Actions). */
export const isSupabaseConfigured = Boolean(url && publishableKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      // Los visitantes no inician sesión: no guardamos sesiones en el navegador.
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 5 } },
    })
  : null
