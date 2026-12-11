/**
 * Envío de sugerencias por correo mediante Formspree.
 *
 * El correo del destinatario NO aparece en el código: se configura dentro de
 * Formspree. Aquí solo se usa el identificador público del formulario.
 */

const FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID
const ENDPOINT = FORM_ID ? `https://formspree.io/f/${FORM_ID}` : null

export const isSuggestionServiceConfigured = Boolean(ENDPOINT)

export const SUGGESTION_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  messageMin: 5,
  messageMax: 1000,
}

/** Fecha y hora legibles en la zona horaria de Madrid. */
function madridTimestamp() {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'full',
    timeStyle: 'medium',
    timeZone: 'Europe/Madrid',
  }).format(new Date())
}

/**
 * Envía la sugerencia. Lanza un Error con un mensaje en español si falla.
 * @param {{ name: string, message: string, honeypot: string }} data
 */
export async function sendSuggestion({ name, message, honeypot }) {
  if (!ENDPOINT) {
    throw new Error('El servicio de sugerencias todavía no está configurado.')
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: 'Nueva sugerencia — Mis reyes',
      Nombre: name,
      Sugerencia: message,
      'Fecha y hora': madridTimestamp(),
      // Campo trampa: los humanos no lo ven; si llega relleno, Formspree lo
      // descarta como spam.
      _gotcha: honeypot,
    }),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const detail = body?.errors?.map((e) => e.message).join(' ')
    throw new Error(detail || 'No se ha podido enviar la sugerencia. Inténtalo de nuevo más tarde.')
  }
}
