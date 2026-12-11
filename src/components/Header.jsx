import { Gift, MessageCircleHeart, Sparkles } from 'lucide-react'
import BethlehemStar from './BethlehemStar.jsx'

const LIVE_LABEL = {
  live: 'Sincronizado en vivo',
  connecting: 'Conectando…',
  offline: 'Sin conexión en vivo',
  unconfigured: 'Modo de vista previa',
}

/**
 * Barra superior fija. Recibe por props el estado de la conexión en tiempo
 * real para mostrar un pequeño indicador.
 */
export default function Header({ liveStatus }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="#inicio" className="brand" aria-label="Mis reyes, ir al inicio">
          <BethlehemStar className="brand__star" />
          <span className="brand__name">
            Mis <em>reyes</em>
          </span>
        </a>

        <nav aria-label="Secciones" className="site-nav">
          <a href="#lista">
            <Gift size={16} aria-hidden="true" />
            <span>Lista</span>
          </a>
          <a href="#progreso">
            <Sparkles size={16} aria-hidden="true" />
            <span>Progreso</span>
          </a>
          <a href="#sugerencias">
            <MessageCircleHeart size={16} aria-hidden="true" />
            <span>Sugerencias</span>
          </a>
        </nav>

        <p className={`live-pill live-pill--${liveStatus}`} role="status" aria-live="polite">
          <span className="live-pill__dot" aria-hidden="true" />
          <span className="live-pill__text">{LIVE_LABEL[liveStatus]}</span>
        </p>
      </div>
    </header>
  )
}
