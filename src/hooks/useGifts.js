/**
 * useGifts — hook personalizado que reúne TODO lo relacionado con los estados
 * de compra:
 *   1. Carga inicial desde Supabase.
 *   2. Suscripción en tiempo real (cambios de otros visitantes).
 *   3. Acción para marcar / desmarcar unidades.
 *   4. Combinación con los datos estáticos de gifts.js.
 *
 * Los componentes solo ven el resultado: { gifts, loadState, liveStatus, ... }.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { GIFTS } from '../data/gifts.js'
import { isSupabaseConfigured } from '../services/supabase.js'
import {
  fetchGiftStatuses,
  subscribeToGiftStatuses,
  updateGiftPurchased,
} from '../services/giftService.js'
import { mergeGiftsWithStatus } from '../utils/giftLogic.js'

/** Aplica una fila solo si es más reciente que la que ya tenemos. */
function applyRow(previous, row) {
  const current = previous[row.gift_id]
  if (current && new Date(current.updated_at) > new Date(row.updated_at)) return previous
  return { ...previous, [row.gift_id]: row }
}

export function useGifts() {
  // Estado: objeto { gift_id: { quantity, purchased, updated_at } }
  const [statusById, setStatusById] = useState({})
  // 'loading' | 'ready' | 'error' | 'unconfigured'
  const [loadState, setLoadState] = useState(isSupabaseConfigured ? 'loading' : 'unconfigured')
  // 'connecting' | 'live' | 'offline'
  const [liveStatus, setLiveStatus] = useState('connecting')
  // Ids de regalos con una petición en curso (para mostrar un spinner)
  const [pendingIds, setPendingIds] = useState(() => new Set())
  // Cambiar este número fuerza una nueva carga (botón «Reintentar»)
  const [reloadToken, setReloadToken] = useState(0)

  // ─── Carga inicial y recargas ─────────────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false // evita actualizar estado si el componente se desmonta

    async function load() {
      try {
        const rows = await fetchGiftStatuses()
        if (!cancelled) {
          setStatusById(rows)
          setLoadState('ready')
        }
      } catch (error) {
        console.error('Error al cargar los estados:', error)
        if (!cancelled) setLoadState('error')
      }
    }

    load()

    // Al volver a la pestaña tras un rato, refrescamos por si se perdió algún
    // evento en tiempo real (p. ej. el móvil suspendió la conexión).
    let hiddenAt = 0
    function handleVisibility() {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > 30_000) load()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    // Función de limpieza: React la ejecuta al desmontar o antes de repetir el efecto.
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [reloadToken])

  // ─── Tiempo real ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured) return
    const unsubscribe = subscribeToGiftStatuses({
      onChange: (row) => setStatusById((prev) => applyRow(prev, row)),
      onStatus: (status) => {
        if (status === 'SUBSCRIBED') setLiveStatus('live')
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED')
          setLiveStatus('offline')
      },
    })
    return unsubscribe
  }, [])

  // ─── Acción: cambiar unidades compradas ──────────────────────────────────
  /**
   * Devuelve { ok, reason } donde reason ∈ ok | conflict | not_found |
   * rate_limited | network. Nunca lanza excepciones: la UI decide qué mostrar.
   */
  const changePurchased = useCallback(async (giftId, expected, next) => {
    setPendingIds((prev) => new Set(prev).add(giftId))
    try {
      const result = await updateGiftPurchased(giftId, expected, next)
      // Tanto si ha ido bien como si hubo conflicto, el servidor nos devuelve
      // el estado real: lo aplicamos para que la pantalla quede sincronizada.
      if (result?.gift_id && typeof result.purchased === 'number') {
        setStatusById((prev) => applyRow(prev, result))
      }
      return { ok: Boolean(result?.ok), reason: result?.reason ?? 'network' }
    } catch (error) {
      console.error('Error al actualizar el regalo:', error)
      return { ok: false, reason: 'network' }
    } finally {
      setPendingIds((prev) => {
        const nextSet = new Set(prev)
        nextSet.delete(giftId)
        return nextSet
      })
    }
  }, [])

  const retry = useCallback(() => {
    setLoadState('loading')
    setReloadToken((n) => n + 1)
  }, [])

  // useMemo: solo recalculamos la lista combinada cuando cambian los estados.
  const gifts = useMemo(() => mergeGiftsWithStatus(GIFTS, statusById), [statusById])

  return { gifts, loadState, liveStatus, pendingIds, changePurchased, retry }
}
