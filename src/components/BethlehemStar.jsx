import { useId } from 'react'

/**
 * Estrella de Belén en SVG. Componente reutilizable: se usa en la cabecera,
 * en el Hero y en el pie. `useId` genera un id único para el degradado, así
 * podemos tener varias estrellas en la página sin que los ids choquen.
 */
export default function BethlehemStar({ className, title }) {
  const id = useId()
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <radialGradient id={`${id}-g`} cx="50%" cy="48%" r="55%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.5" stopColor="#f1d396" />
          <stop offset="1" stopColor="#c99a3e" />
        </radialGradient>
      </defs>
      <path
        fill={`url(#${id}-g)`}
        d="M32 2l3.6 22.4L58 28l-22.4 3.6L32 62l-3.6-30.4L6 28l22.4-3.6z"
      />
      <path
        fill={`url(#${id}-g)`}
        opacity="0.55"
        d="M32 16l1.8 9.8 9.4-3.2-6.6 7.4 6.6 7.4-9.4-3.2L32 44l-1.8-9.8-9.4 3.2 6.6-7.4-6.6-7.4 9.4 3.2z"
      />
      <circle cx="32" cy="28" r="2.6" fill="#fffdf6" />
    </svg>
  )
}
