import { ArrowDown, MessageCircleHeart } from 'lucide-react'
import BethlehemStar from './BethlehemStar.jsx'
import Countdown from './Countdown.jsx'

/**
 * Los tres reyes de la constelación (el cinturón de Orión, conocido en España
 * como «los Tres Reyes Magos»). Son datos: el JSX los recorre con map().
 */
const KINGS = [
  { name: 'Melchor', x: 118, y: 268 },
  { name: 'Gaspar', x: 186, y: 236 },
  { name: 'Baltasar', x: 254, y: 206 },
]

/** Estrellas tenues de fondo de la constelación: [x, y, radio] */
const FAINT_STARS = [
  [60, 120, 1.2], [96, 330, 1], [150, 360, 1.4], [230, 330, 1], [300, 300, 1.3],
  [320, 140, 1], [40, 230, 1], [210, 140, 0.9], [350, 230, 1.1], [270, 380, 0.9],
]

function Constellation() {
  return (
    <div className="constellation" aria-hidden="true">
      <svg viewBox="0 0 380 420" className="constellation__svg">
        {/* Estela de la estrella guía hacia los reyes */}
        <defs>
          <linearGradient id="trail" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4dca6" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f4dca6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M300 70 C 250 140, 210 190, 140 260" stroke="url(#trail)" strokeWidth="1" fill="none" strokeDasharray="2 6" />

        {FAINT_STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} className="constellation__faint" />
        ))}

        {/* Líneas que unen a los tres reyes */}
        <polyline
          points={KINGS.map((k) => `${k.x},${k.y}`).join(' ')}
          className="constellation__line"
        />

        {KINGS.map((king, index) => (
          <g key={king.name} className="constellation__king" style={{ '--i': index }}>
            <circle cx={king.x} cy={king.y} r="14" className="constellation__halo" />
            <circle cx={king.x} cy={king.y} r="3.4" className="constellation__star" />
            <text x={king.x} y={king.y + 30} textAnchor="middle" className="constellation__label">
              {king.name}
            </text>
          </g>
        ))}
      </svg>
      <BethlehemStar className="constellation__guide" />
      <div className="constellation__glow" />
    </div>
  )
}

export default function Hero() {
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Noche del 5 al 6 de enero</p>
          <h1 id="hero-title" className="hero__title">
            Mis <em>reyes</em>
          </h1>
          <p className="hero__tagline">La magia de los Reyes Magos comienza aquí</p>
          <p className="hero__text">
            Aquí encontrarás mi lista de deseos. Si decides regalarme algo, recuerda marcarlo
            como comprado para evitar regalos repetidos.
          </p>
          <div className="hero__actions">
            <a href="#lista" className="btn btn-gold">
              Ver la lista de deseos
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a href="#sugerencias" className="btn btn-ghost">
              <MessageCircleHeart size={18} aria-hidden="true" />
              Sugerir un regalo
            </a>
          </div>
        </div>

        <Constellation />
      </div>

      <div className="container">
        <Countdown />
      </div>
    </section>
  )
}
