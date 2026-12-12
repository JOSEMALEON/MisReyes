import { useState } from 'react'
import { Check, CircleAlert, ExternalLink, Minus, Plus, RotateCcw, Ruler, Star } from 'lucide-react'
import { CATEGORY_BY_ID, PRIORITY_BY_VALUE } from '../data/categories.js'
import { formatPrice, formatShortDate, publicAsset } from '../utils/format.js'
import { STATUS, STATUS_LABEL } from '../utils/giftLogic.js'
import CategoryIcon from './CategoryIcon.jsx'

/** Atributos para abrir enlaces externos de forma segura en otra pestaña. */
const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' }

/* ─── Subcomponentes pequeños (solo se usan en esta tarjeta) ─────────────── */

function GiftImage({ gift }) {
  const category = CATEGORY_BY_ID[gift.category]
  if (!gift.image) {
    return (
      <div className="gift-card__placeholder">
        <CategoryIcon name={category?.icon} size={40} strokeWidth={1.2} />
        <span>Foto pendiente</span>
      </div>
    )
  }
  return (
    <>
      <img
        src={publicAsset(gift.image)}
        alt={gift.imageNote ? `${gift.imageNote}: producto similar a ${gift.name}` : `Fotografía de ${gift.name}`}
        width="800"
        height="600"
        loading="lazy"
        decoding="async"
      />
      {gift.imageNote && <span className="gift-card__image-note">{gift.imageNote}</span>}
    </>
  )
}

function StatusBadge({ status, loading }) {
  if (loading) return <span className="badge badge--skeleton" aria-hidden="true" />
  return (
    <span className={`badge badge--${status}`}>
      {status === STATUS.PURCHASED && <Check size={14} strokeWidth={3} aria-hidden="true" />}
      {STATUS_LABEL[status]}
    </span>
  )
}

function PriorityBadge({ value }) {
  const priority = PRIORITY_BY_VALUE[value]
  if (!priority) return null // sin prioridad configurada → no se muestra nada
  return (
    <span className="priority" title={priority.label}>
      <span aria-hidden="true">
        {Array.from({ length: priority.stars }, (_, i) => (
          <Star key={i} size={13} fill="currentColor" strokeWidth={0} />
        ))}
      </span>
      <span className="priority__label">{priority.label}</span>
    </span>
  )
}

function Price({ gift }) {
  const hasAlternatives = gift.alternatives.length > 0
  const price = formatPrice(gift.referencePrice)
  if (!price) return <p className="price price--unknown">Consultar precio</p>
  return (
    <p className="price">
      {hasAlternatives && <span className="price__from">desde </span>}
      <span className="price__value">{price}</span>
      <span className="price__note">
        Orientativo{gift.priceCheckedAt ? ` · ${formatShortDate(gift.priceCheckedAt)}` : ''}
      </span>
    </p>
  )
}

/** Unidades compradas en forma de puntos: ●○ = 1 de 2 */
function UnitPips({ purchased, quantity }) {
  return (
    <div className="pips">
      <span className="pips__dots" aria-hidden="true">
        {Array.from({ length: quantity }, (_, i) => (
          <span key={i} className={`pips__dot ${i < purchased ? 'is-on' : ''}`} />
        ))}
      </span>
      <span>
        {purchased} de {quantity} comprados
      </span>
    </div>
  )
}

/* ─── Tarjeta ─────────────────────────────────────────────────────────────── */

/**
 * @param {object}   props.gift            Regalo combinado (datos + estado)
 * @param {boolean}  props.loading         Estados aún cargando (skeleton)
 * @param {boolean}  props.disabled        No se puede modificar (sin conexión)
 * @param {boolean}  props.pending         Hay una petición en curso
 * @param {Function} props.onRequestChange (gift, nuevaCantidad) => void
 */
export default function GiftCard({ gift, loading, disabled, pending, onRequestChange }) {
  const { status, purchased, quantity } = gift
  const isMulti = quantity > 1
  const isPurchased = status === STATUS.PURCHASED
  const locked = loading || disabled || pending

  // Animación de celebración: guardamos el estado anterior para detectar el
  // momento en que pasa a «comprado» (patrón recomendado por React para
  // reaccionar a cambios de props sin useEffect).
  const [previous, setPrevious] = useState({ status, synced: gift.synced })
  const [celebration, setCelebration] = useState(0)
  if (previous.status !== status || previous.synced !== gift.synced) {
    if (previous.synced && status === STATUS.PURCHASED && previous.status !== STATUS.PURCHASED) {
      setCelebration((n) => n + 1)
    }
    setPrevious({ status, synced: gift.synced })
  }

  const category = CATEGORY_BY_ID[gift.category]
  const needsSize = gift.sizeRequired || gift.size
  const mainUrl = gift.url ?? gift.alternatives[0]?.url

  return (
    <article
      className={`gift-card glass gift-card--${loading ? 'loading' : status}`}
      aria-labelledby={`gift-${gift.id}-title`}
    >
      <div className="gift-card__media">
        <GiftImage gift={gift} />
        <div className="gift-card__badges">
          <StatusBadge status={status} loading={loading} />
          <PriorityBadge value={gift.priority} />
        </div>
        {celebration > 0 && <span key={celebration} className="celebrate" aria-hidden="true" />}
      </div>

      <div className="gift-card__body">
        <p className="gift-card__meta">
          <span className="gift-card__category">
            <CategoryIcon name={category?.icon} size={14} />
            {gift.categoryLabel}
          </span>
          <span className="gift-card__store">{gift.store}</span>
        </p>

        <h3 id={`gift-${gift.id}-title`} className="gift-card__title">
          {gift.name}
        </h3>
        {gift.brand && <p className="gift-card__brand">{gift.brand}</p>}
        {gift.description && <p className="gift-card__desc">{gift.description}</p>}
        {gift.note && (
          <p className="gift-card__alert">
            <CircleAlert size={16} aria-hidden="true" />
            <span>{gift.note}</span>
          </p>
        )}

        {/* Alternativas: varias tiendas/modelos para UN mismo regalo */}
        {gift.alternatives.length > 0 && (
          <div className="alternatives">
            <p className="alternatives__title">Cualquiera de estas opciones me vale:</p>
            <ul>
              {gift.alternatives.map((alt, index) => (
                <li key={alt.id}>
                  <a href={alt.url} {...EXTERNAL} className="alternative">
                    <span className="alternative__index">Opción {index + 1}</span>
                    <span className="alternative__label">{alt.label}</span>
                    <span className="alternative__price">{formatPrice(alt.price) ?? 'Consultar'}</span>
                    <ExternalLink size={14} aria-hidden="true" />
                    <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="gift-card__facts">
          <div>
            <dt>Cantidad</dt>
            <dd>
              {quantity} {quantity === 1 ? 'unidad' : 'unidades'}
            </dd>
          </div>
          {needsSize && (
            <div>
              <dt>
                <Ruler size={13} aria-hidden="true" /> Talla
              </dt>
              <dd className={gift.size ? '' : 'is-pending'}>{gift.size ?? 'Pendiente'}</dd>
            </div>
          )}
        </dl>

        <Price gift={gift} />
        {gift.priceNote && <p className="gift-card__note">{gift.priceNote}</p>}

        {isMulti && !loading && <UnitPips purchased={purchased} quantity={quantity} />}

        <div className="gift-card__actions">
          {mainUrl && gift.alternatives.length === 0 && (
            <a href={mainUrl} {...EXTERNAL} className="btn btn-ghost btn-sm">
              Ver producto
              <ExternalLink size={15} aria-hidden="true" />
              <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
            </a>
          )}

          {isMulti ? (
            <div className="stepper" role="group" aria-label={`Unidades compradas de ${gift.name}`}>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => onRequestChange(gift, purchased - 1)}
                disabled={locked || purchased <= 0}
                aria-label="Desmarcar una unidad"
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <span className="stepper__value" aria-live="polite">
                {pending ? <span className="spinner" aria-label="Guardando" /> : `${purchased}/${quantity}`}
              </span>
              <button
                type="button"
                className="btn btn-emerald btn-icon"
                onClick={() => onRequestChange(gift, purchased + 1)}
                disabled={locked || purchased >= quantity}
                aria-label="Marcar una unidad como comprada"
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          ) : isPurchased ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onRequestChange(gift, 0)}
              disabled={locked}
            >
              {pending ? <span className="spinner" aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
              Marcar como disponible
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-emerald btn-sm"
              onClick={() => onRequestChange(gift, 1)}
              disabled={locked}
            >
              {pending ? <span className="spinner" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
              Marcar como comprado
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
