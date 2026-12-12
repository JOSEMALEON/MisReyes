import { CircleCheck, CircleDashed, Gift, PieChart } from 'lucide-react'
import ProgressBar from './ProgressBar.jsx'

/**
 * Indicadores de progreso. Recibe `stats` ya calculadas (ver computeStats en
 * utils/giftLogic.js); este componente solo se ocupa de pintarlas.
 */
export default function GiftStats({ stats, loading }) {
  const tiles = [
    { key: 'total', label: 'Regalos en la lista', value: stats.totalGifts, icon: Gift, tone: 'neutral' },
    { key: 'available', label: 'Disponibles', value: stats.available, icon: CircleDashed, tone: 'gold' },
    { key: 'partial', label: 'Parcialmente comprados', value: stats.partial, icon: PieChart, tone: 'amber' },
    { key: 'purchased', label: 'Comprados', value: stats.purchased, icon: CircleCheck, tone: 'emerald' },
  ]

  return (
    <section id="progreso" className="stats" aria-labelledby="stats-title" aria-busy={loading}>
      <div className="stats__panel glass">
        <div className="stats__headline">
          <div>
            <p className="eyebrow">Progreso de la lista</p>
            <h2 id="stats-title" className="stats__title">
              {loading ? (
                <span className="skeleton skeleton--text" />
              ) : (
                <>
                  <span className="stats__percent">{stats.percent}</span>
                  <span className="stats__percent-sign">%</span>
                  <span className="visually-hidden"> de las unidades ya están compradas</span>
                </>
              )}
            </h2>
          </div>
          <p className="stats__units">
            <span>
              <strong>{stats.purchasedUnits}</strong> de <strong>{stats.totalUnits}</strong> unidades
              compradas
            </span>
            <span className="stats__units-note">
              {stats.totalGifts} regalos · {stats.totalUnits} unidades (algunos regalos admiten varias)
            </span>
          </p>
        </div>

        <ProgressBar value={stats.purchasedUnits} max={stats.totalUnits} label="Unidades compradas" />

        <ul className="stats__tiles">
          {tiles.map(({ key, label, value, icon: Icon, tone }) => (
            <li key={key} className={`stat-tile stat-tile--${tone}`}>
              <Icon size={18} aria-hidden="true" className="stat-tile__icon" />
              <span className="stat-tile__value">{loading && key !== 'total' ? '–' : value}</span>
              <span className="stat-tile__label">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
