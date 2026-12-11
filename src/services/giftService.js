/**
 * Acceso a los estados de compra en Supabase.
 * Los componentes no llaman a Supabase directamente: usan estas funciones
 * (a través del hook useGifts). Así, si algún día cambiamos de base de datos,
 * solo habría que modificar este archivo.
 */
import { supabase } from './supabase.js'

const TABLE = 'gift_status'

/** Convierte la lista de filas en un objeto { [gift_id]: fila } */
function indexById(rows) {
  return Object.fromEntries(rows.map((row) => [row.gift_id, row]))
}

/** Lee el estado de todos los regalos (una sola petición). */
export async function fetchGiftStatuses() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('gift_id, quantity, purchased, updated_at')

  if (error) throw error
  return indexById(data)
}

/**
 * Pide al servidor cambiar la cantidad comprada de un regalo.
 * `expected` es lo que el visitante ve en pantalla; si otra persona lo ha
 * cambiado entretanto, el servidor responde { ok: false, reason: 'conflict' }.
 */
export async function updateGiftPurchased(giftId, expected, next) {
  const { data, error } = await supabase.rpc('update_gift_purchased', {
    p_gift_id: giftId,
    p_expected: expected,
    p_new: next,
  })

  if (error) throw error
  return data // { ok, reason, gift_id, quantity, purchased, updated_at }
}

/**
 * Se suscribe a los cambios en tiempo real de la tabla de estados.
 * Devuelve una función para cancelar la suscripción (la usará useEffect).
 */
export function subscribeToGiftStatuses({ onChange, onStatus }) {
  const channel = supabase
    .channel('gift-status-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, (payload) => {
      if (payload.new?.gift_id) onChange(payload.new)
    })
    .subscribe((status) => onStatus?.(status))

  return () => {
    supabase.removeChannel(channel)
  }
}
