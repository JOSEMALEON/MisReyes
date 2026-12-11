/**
 * Comprueba la coherencia de src/data/gifts.js:
 *  - ids únicos y con formato válido
 *  - categorías y prioridades existentes
 *  - URLs https
 *  - imágenes presentes en /public
 *  - cada regalo está registrado en alguna migración SQL con la MISMA cantidad
 *
 * Uso:  npm run check:gifts
 * Se ejecuta también en GitHub Actions antes de compilar.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { GIFTS } from '../src/data/gifts.js'
import { CATEGORY_BY_ID, PRIORITY_BY_VALUE } from '../src/data/categories.js'

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const errors = []
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

// Cantidades registradas en las migraciones: ('id', cantidad)
const migrationsDir = join(ROOT, 'supabase', 'migrations')
const sql = readdirSync(migrationsDir)
  .sort()
  .map((file) => readFileSync(join(migrationsDir, file), 'utf8'))
  .join('\n')
const dbQuantities = new Map()
for (const [, id, qty] of sql.matchAll(/\(\s*'([a-z0-9-]+)'\s*,\s*(\d+)\s*\)/g)) {
  dbQuantities.set(id, Number(qty)) // la última migración prevalece
}

const seen = new Set()
for (const gift of GIFTS) {
  const where = `Regalo «${gift.id ?? gift.name}»`
  if (!gift.id || !ID_PATTERN.test(gift.id) || gift.id.length > 60) errors.push(`${where}: id inválido`)
  if (seen.has(gift.id)) errors.push(`${where}: id duplicado`)
  seen.add(gift.id)
  if (!gift.name) errors.push(`${where}: falta el nombre`)
  if (!CATEGORY_BY_ID[gift.category]) errors.push(`${where}: categoría desconocida «${gift.category}»`)
  if (gift.priority != null && !PRIORITY_BY_VALUE[gift.priority]) errors.push(`${where}: prioridad inválida`)
  if (!Number.isInteger(gift.quantity) || gift.quantity < 1 || gift.quantity > 20)
    errors.push(`${where}: cantidad inválida`)

  const links = [gift.url, ...(gift.alternatives ?? []).map((a) => a.url)].filter(Boolean)
  if (links.length === 0) errors.push(`${where}: no tiene ningún enlace`)
  for (const link of links) if (!link.startsWith('https://')) errors.push(`${where}: el enlace debe ser https`)

  const images = [gift.image, ...(gift.alternatives ?? []).map((a) => a.image)].filter(Boolean)
  for (const image of images)
    if (!existsSync(join(ROOT, 'public', image))) errors.push(`${where}: no existe public/${image}`)

  if (!dbQuantities.has(gift.id)) errors.push(`${where}: no está registrado en supabase/migrations`)
  else if (dbQuantities.get(gift.id) !== gift.quantity)
    errors.push(`${where}: cantidad ${gift.quantity} ≠ ${dbQuantities.get(gift.id)} en la base de datos`)
}

if (errors.length) {
  console.error(`✖ ${errors.length} problema(s) en la lista de regalos:\n  - ${errors.join('\n  - ')}`)
  process.exit(1)
}

const units = GIFTS.reduce((sum, g) => sum + g.quantity, 0)
console.log(`✔ Lista correcta: ${GIFTS.length} regalos, ${units} unidades.`)
