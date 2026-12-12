import { useMemo, useState } from 'react'
import { CloudOff, RefreshCw } from 'lucide-react'
import { filterGifts, sortGifts, STATUS } from '../utils/giftLogic.js'
import GiftFilters from './GiftFilters.jsx'
import GiftList from './GiftList.jsx'
import GiftSearch from './GiftSearch.jsx'
import MySizes from './MySizes.jsx'

const INITIAL_FILTERS = { query: '', status: 'all', category: 'all', priority: 'all', sortBy: 'original' }

/**
 * Sección «Lista de deseos»: guarda el estado de búsqueda/filtros/orden y
 * calcula la lista visible. Cada vez que cambia `filters`, React vuelve a
 * ejecutar esta función y la interfaz se actualiza sola.
 */
export default function GiftSection({ gifts, loadState, pendingIds, onRequestChange, onRetry }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS)

  const updateFilter = (field, value) => setFilters((prev) => ({ ...prev, [field]: value }))

  // useMemo evita repetir el filtrado si no han cambiado ni los regalos ni los filtros.
  const visibleGifts = useMemo(() => sortGifts(filterGifts(gifts, filters), filters.sortBy), [gifts, filters])

  // Contadores para las pastillas de estado (respetan la categoría y la búsqueda).
  const counts = useMemo(() => {
    const base = filterGifts(gifts, { ...filters, status: 'all' })
    return {
      all: base.length,
      [STATUS.AVAILABLE]: base.filter((g) => g.status === STATUS.AVAILABLE).length,
      [STATUS.PARTIAL]: base.filter((g) => g.status === STATUS.PARTIAL).length,
      [STATUS.PURCHASED]: base.filter((g) => g.status === STATUS.PURCHASED).length,
    }
  }, [gifts, filters])

  const hasPriorities = gifts.some((g) => g.priority)
  const loading = loadState === 'loading'
  const offline = loadState === 'error' || loadState === 'unconfigured'

  return (
    <section id="lista" className="section gifts" aria-labelledby="gifts-title">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Lista de deseos</p>
          <h2 id="gifts-title" className="section-title">
            Mis regalos
          </h2>
          <p className="section-lead">
            Elige un regalo, cómpralo en su tienda y márcalo aquí para que nadie lo repita. El cambio
            lo verán al instante todas las personas que visiten la lista.
          </p>
        </div>

        <MySizes />

        {loadState === 'error' && (
          <div className="banner banner--error glass" role="alert">
            <CloudOff size={20} aria-hidden="true" />
            <p>
              No hemos podido conectar con la lista compartida. Puedes ver los regalos, pero de momento
              no es posible marcarlos.
            </p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onRetry}>
              <RefreshCw size={15} aria-hidden="true" /> Reintentar
            </button>
          </div>
        )}
        {loadState === 'unconfigured' && (
          <div className="banner glass" role="status">
            <CloudOff size={20} aria-hidden="true" />
            <p>Vista previa: la base de datos compartida aún no está configurada.</p>
          </div>
        )}

        <div className="toolbar glass">
          <GiftSearch value={filters.query} onChange={(value) => updateFilter('query', value)} />
          <GiftFilters filters={filters} onChange={updateFilter} counts={counts} hasPriorities={hasPriorities} />
        </div>

        <p className="results-count" aria-live="polite">
          {visibleGifts.length === gifts.length
            ? `${gifts.length} regalos`
            : `${visibleGifts.length} de ${gifts.length} regalos`}
        </p>

        <GiftList
          gifts={visibleGifts}
          loading={loading}
          disabled={offline}
          pendingIds={pendingIds}
          onRequestChange={onRequestChange}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />
      </div>
    </section>
  )
}
