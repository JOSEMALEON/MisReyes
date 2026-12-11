/**
 * Lógica pura (sin React) sobre regalos: estados, filtros, orden y estadísticas.
 * Al ser funciones puras son fáciles de entender y de probar.
 */
import { CATEGORY_BY_ID } from '../data/categories.js'
import { normalizeText } from './format.js'

export const STATUS = {
  AVAILABLE: 'available',
  PARTIAL: 'partial',
  PURCHASED: 'purchased',
}

export const STATUS_LABEL = {
  [STATUS.AVAILABLE]: 'Disponible',
  [STATUS.PARTIAL]: 'Parcialmente comprado',
  [STATUS.PURCHASED]: 'Comprado',
}

/** Estado a partir de las unidades compradas y solicitadas. */
export function getStatus(purchased, quantity) {
  if (purchased <= 0) return STATUS.AVAILABLE
  if (purchased >= quantity) return STATUS.PURCHASED
  return STATUS.PARTIAL
}

/** Precio de referencia: el del regalo o el más bajo de sus alternativas. */
export function getReferencePrice(gift) {
  const prices = [gift.price, ...(gift.alternatives ?? []).map((a) => a.price)].filter(
    (p) => typeof p === 'number',
  )
  return prices.length ? Math.min(...prices) : null
}

/**
 * Combina los datos estáticos (gifts.js) con los estados de Supabase.
 * Si la base de datos no tiene aún un regalo, se considera 0 comprados.
 */
export function mergeGiftsWithStatus(gifts, statusById) {
  return gifts.map((gift, index) => {
    const remote = statusById[gift.id]
    const quantity = remote?.quantity ?? gift.quantity
    const purchased = Math.min(remote?.purchased ?? 0, quantity)
    return {
      ...gift,
      order: index,
      quantity,
      purchased,
      status: getStatus(purchased, quantity),
      referencePrice: getReferencePrice(gift),
      categoryLabel: CATEGORY_BY_ID[gift.category]?.label ?? gift.category,
      synced: Boolean(remote),
    }
  })
}

/** Aplica búsqueda y filtros. */
export function filterGifts(gifts, { query, status, category, priority }) {
  const q = normalizeText(query.trim())
  return gifts.filter((gift) => {
    if (status !== 'all' && gift.status !== status) return false
    if (category !== 'all' && gift.category !== category) return false
    if (priority !== 'all' && String(gift.priority) !== priority) return false
    if (!q) return true
    const haystack = normalizeText(
      [gift.name, gift.brand, gift.categoryLabel, gift.store, ...gift.alternatives.map((a) => a.label)].join(' '),
    )
    return haystack.includes(q)
  })
}

/**
 * Ordena una copia de la lista. Los precios desconocidos van siempre al final,
 * tanto en orden ascendente como descendente.
 */
export function sortGifts(gifts, sortBy) {
  const list = [...gifts]
  const byOrder = (a, b) => a.order - b.order
  const byPrice = (direction) => (a, b) => {
    if (a.referencePrice === null && b.referencePrice === null) return byOrder(a, b)
    if (a.referencePrice === null) return 1
    if (b.referencePrice === null) return -1
    return (a.referencePrice - b.referencePrice) * direction || byOrder(a, b)
  }

  switch (sortBy) {
    case 'price-asc':
      return list.sort(byPrice(1))
    case 'price-desc':
      return list.sort(byPrice(-1))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    case 'priority':
      return list.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || byOrder(a, b))
    default:
      return list.sort(byOrder)
  }
}

/** Indicadores de la sección de estadísticas. */
export function computeStats(gifts) {
  const stats = {
    totalGifts: gifts.length,
    available: 0,
    partial: 0,
    purchased: 0,
    totalUnits: 0,
    purchasedUnits: 0,
  }
  for (const gift of gifts) {
    stats[gift.status] += 1
    stats.totalUnits += gift.quantity
    stats.purchasedUnits += gift.purchased
  }
  // El porcentaje se calcula por unidades: 1 de 2 bastones cuenta como medio regalo.
  stats.percent = stats.totalUnits ? Math.round((stats.purchasedUnits / stats.totalUnits) * 100) : 0
  return stats
}
