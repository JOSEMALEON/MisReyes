import { useCountdown } from '../hooks/useCountdown.js'

/** Añade un cero a la izquierda: 7 → "07" */
const pad = (n) => String(n).padStart(2, '0')

export default function Countdown() {
  const { days, hours, minutes, seconds, isToday, year } = useCountdown()

  // Renderizado condicional: el 6 de enero mostramos un mensaje especial.
  if (isToday) {
    return (
      <div className="countdown glass countdown--today" role="status">
        <p className="countdown__today">¡Hoy es el Día de Reyes! ✨ Que la magia te acompañe.</p>
      </div>
    )
  }

  const units = [
    { label: 'días', value: days },
    { label: 'horas', value: hours },
    { label: 'minutos', value: minutes },
    { label: 'segundos', value: seconds },
  ]

  return (
    <div className="countdown glass">
      <div className="countdown__head">
        <p className="countdown__title">
          <span className="countdown__pulse" aria-hidden="true" />
          Cuenta atrás · 6 de enero de {year}
        </p>
        <p className="countdown__tz">Hora peninsular · Madrid</p>
      </div>

      {/*
        Para lectores de pantalla damos un resumen estático (no se anuncia cada
        segundo); las cifras animadas quedan ocultas para ellos.
      */}
      <p className="visually-hidden">
        Faltan {days} días, {hours} horas y {minutes} minutos para el Día de Reyes.
      </p>

      <ol className="countdown__grid" aria-hidden="true">
        {units.map((unit) => (
          <li key={unit.label} className="countdown__cell">
            <span className="countdown__value">{unit.label === 'días' ? unit.value : pad(unit.value)}</span>
            <span className="countdown__label">{unit.label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
