import { SearchX } from 'lucide-react'
import GiftCard from './GiftCard.jsx'

/**
 * Pinta la lista de tarjetas con map(). Cada tarjeta lleva una `key` estable
 * (el id del regalo) para que React sepa qué elemento es cuál cuando la lista
 * se filtra o se reordena.
 */
export default function GiftList({ gifts, loading, disabled, pendingIds, onRequestChange, onReset }) {
  if (gifts.length === 0) {
    return (
      <div className="empty glass" role="status">
        <SearchX size={36} strokeWidth={1.4} aria-hidden="true" />
        <h3>No hay regalos que coincidan</h3>
        <p>Prueba con otra búsqueda o quita algún filtro.</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
          Ver todos los regalos
        </button>
      </div>
    )
  }

  return (
    <ul className="gift-grid">
      {gifts.map((gift) => (
        <li key={gift.id}>
          <GiftCard
            gift={gift}
            loading={loading}
            disabled={disabled}
            pending={pendingIds.has(gift.id)}
            onRequestChange={onRequestChange}
          />
        </li>
      ))}
    </ul>
  )
}
