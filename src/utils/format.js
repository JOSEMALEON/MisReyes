const priceFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** 119 → "119 €"; null → null */
export function formatPrice(value) {
  return typeof value === 'number' ? priceFormatter.format(value) : null
}

/** '2026-12-12' → "12 dic 2026" */
export function formatShortDate(isoDate) {
  if (!isoDate) return null
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/Madrid',
  }).format(new Date(`${isoDate}T12:00:00Z`))
}

/** Normaliza texto para búsquedas: minúsculas y sin tildes. */
export function normalizeText(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

/** Ruta pública respetando la base de Vite (/MisReyes/ en GitHub Pages). */
export function publicAsset(path) {
  return path ? `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}` : null
}
