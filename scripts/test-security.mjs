/**
 * Pruebas de seguridad de la base de datos con la clave PÚBLICA, es decir,
 * haciendo exactamente lo que podría intentar cualquier visitante.
 *
 * Uso (PowerShell):
 *   node --env-file=.env.local scripts/test-security.mjs
 *
 * Solo modifica el regalo de pruebas indicado en TEST_GIFT y lo deja como estaba.
 */
const URL_BASE = process.env.VITE_SUPABASE_URL
const KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!URL_BASE || !KEY) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY')
  process.exit(1)
}

const TEST_GIFT = 'bastones-mt500' // cantidad 2: permite probar límites
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }
let failures = 0

async function api(path, options = {}) {
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, { headers, ...options })
  const text = await res.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  return { status: res.status, body }
}

const rpc = (p_gift_id, p_expected, p_new) =>
  api('rpc/update_gift_purchased', {
    method: 'POST',
    body: JSON.stringify({ p_gift_id, p_expected, p_new }),
  })

function check(name, condition, detail) {
  console.log(`${condition ? '✔' : '✖'} ${name}${condition ? '' : `  → ${JSON.stringify(detail)}`}`)
  if (!condition) failures++
}

async function current() {
  const r = await api(`gift_status?gift_id=eq.${TEST_GIFT}&select=purchased,quantity`)
  return r.body[0]
}

// ── Lectura ───────────────────────────────────────────────────────────────
const all = await api('gift_status?select=gift_id,quantity,purchased')
check('Lectura pública de estados', all.status === 200 && all.body.length >= 13, all)
const units = Array.isArray(all.body) ? all.body.reduce((s, r) => s + r.quantity, 0) : 0
const { GIFTS } = await import('../src/data/gifts.js')
const expectedUnits = GIFTS.reduce((s, g) => s + g.quantity, 0)
check(
  `${GIFTS.length} regalos y ${expectedUnits} unidades registradas (hay ${all.body.length} y ${units})`,
  all.body.length === GIFTS.length && units === expectedUnits,
)

const events = await api('gift_events?select=*')
check('El historial NO es legible por visitantes', events.status !== 200 || (Array.isArray(events.body) && events.body.length === 0), events)

// ── Escritura directa (debe fallar) ───────────────────────────────────────
const ins = await api('gift_status', { method: 'POST', body: JSON.stringify({ gift_id: 'hackeo', quantity: 1 }) })
check('No se pueden añadir regalos', ins.status >= 400, ins)

const upd = await api(`gift_status?gift_id=eq.${TEST_GIFT}`, {
  method: 'PATCH',
  headers: { ...headers, Prefer: 'return=representation' },
  body: JSON.stringify({ purchased: 2 }),
})
check('No se puede modificar la tabla directamente', upd.status >= 400 || (Array.isArray(upd.body) && upd.body.length === 0), upd)

const bulk = await api('gift_status?purchased=gte.0', {
  method: 'PATCH',
  headers: { ...headers, Prefer: 'return=representation' },
  body: JSON.stringify({ purchased: 0 }),
})
check('No se permiten modificaciones masivas', bulk.status >= 400 || (Array.isArray(bulk.body) && bulk.body.length === 0), bulk)

const del = await api(`gift_status?gift_id=eq.${TEST_GIFT}`, { method: 'DELETE', headers: { ...headers, Prefer: 'return=representation' } })
check('No se pueden eliminar regalos', del.status >= 400 || (Array.isArray(del.body) && del.body.length === 0), del)

const evIns = await api('gift_events', { method: 'POST', body: JSON.stringify({ gift_id: TEST_GIFT, purchased_before: 0, purchased_after: 1 }) })
check('No se puede escribir en el historial', evIns.status >= 400, evIns)

// ── RPC: validaciones ─────────────────────────────────────────────────────
const before = await current()
const start = before.purchased

const jump = await rpc(TEST_GIFT, start, start + 2)
check('La RPC rechaza saltos de más de una unidad', jump.status >= 400, jump)

const negative = await rpc(TEST_GIFT, 0, -1)
check('La RPC no permite cantidades negativas', negative.status >= 400 || negative.body?.ok === false, negative)

const unknown = await rpc('no-existe', 0, 1)
check('La RPC rechaza regalos inexistentes', unknown.body?.ok === false && unknown.body?.reason === 'not_found', unknown)

const stale = await rpc(TEST_GIFT, start === 0 ? 1 : 0, start === 0 ? 2 : 1)
check('La RPC detecta estados desactualizados (conflicto)', stale.body?.ok === false && stale.body?.reason === 'conflict', stale)

// ── Concurrencia: dos «personas» pulsan a la vez ──────────────────────────
if (start < before.quantity) {
  const [a, b] = await Promise.all([rpc(TEST_GIFT, start, start + 1), rpc(TEST_GIFT, start, start + 1)])
  const oks = [a.body?.ok, b.body?.ok].filter(Boolean).length
  const after = await current()
  check('Concurrencia: solo una de dos pulsaciones simultáneas se aplica', oks === 1 && after.purchased === start + 1, { a: a.body, b: b.body, after })

  // Límite superior
  let value = after.purchased
  while (value < before.quantity) {
    await rpc(TEST_GIFT, value, value + 1)
    value++
  }
  const over = await rpc(TEST_GIFT, value, value + 1)
  check('La RPC no supera la cantidad solicitada', over.status >= 400 || over.body?.ok === false, over)

  // Restaurar el estado original
  while (value > start) {
    await rpc(TEST_GIFT, value, value - 1)
    value--
  }
}
const restored = await current()
check(`Estado de prueba restaurado (${restored.purchased})`, restored.purchased === start, restored)

console.log(failures ? `\n✖ ${failures} prueba(s) fallida(s)` : '\n✔ Todas las pruebas de seguridad han pasado')
process.exit(failures ? 1 : 0)
