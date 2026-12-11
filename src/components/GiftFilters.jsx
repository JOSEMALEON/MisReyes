import { CATEGORIES, PRIORITIES } from '../data/categories.js'
import { STATUS } from '../utils/giftLogic.js'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: STATUS.AVAILABLE, label: 'Disponibles' },
  { value: STATUS.PARTIAL, label: 'Parciales' },
  { value: STATUS.PURCHASED, label: 'Comprados' },
]

const SORT_OPTIONS = [
  { value: 'original', label: 'Orden original' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre (A–Z)' },
  { value: 'priority', label: 'Prioridad' },
]

/**
 * Filtros de la lista. Es un componente "presentacional": no guarda estado
 * propio, recibe `filters` y avisa de los cambios con `onChange(campo, valor)`.
 */
export default function GiftFilters({ filters, onChange, counts, hasPriorities }) {
  return (
    <div className="filters">
      <fieldset className="chips">
        <legend className="visually-hidden">Filtrar por estado</legend>
        {STATUS_OPTIONS.map((option) => (
          <label key={option.value} className="chip">
            <input
              type="radio"
              name="status"
              value={option.value}
              checked={filters.status === option.value}
              onChange={() => onChange('status', option.value)}
            />
            <span>
              {option.label}
              <span className="chip__count">{counts[option.value]}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="filters__selects">
        <div className="select">
          <label htmlFor="filter-category">Categoría</label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
          >
            <option value="all">Todas</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Solo mostramos el filtro de prioridad si hay alguna configurada */}
        {hasPriorities && (
          <div className="select">
            <label htmlFor="filter-priority">Prioridad</label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(e) => onChange('priority', e.target.value)}
            >
              <option value="all">Todas</option>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={String(p.value)}>
                  {'★'.repeat(p.stars)} {p.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="select">
          <label htmlFor="sort-by">Ordenar</label>
          <select id="sort-by" value={filters.sortBy} onChange={(e) => onChange('sortBy', e.target.value)}>
            {SORT_OPTIONS.filter((o) => o.value !== 'priority' || hasPriorities).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
