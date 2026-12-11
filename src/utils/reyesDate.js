/**
 * Cálculos de fecha para la cuenta atrás, siempre en la zona Europe/Madrid,
 * independientemente de la zona horaria del dispositivo del visitante.
 */

export const TIME_ZONE = 'Europe/Madrid'

/** Devuelve { year, month, day, hour, minute, second } de `date` en Madrid. */
export function getZonedParts(date, timeZone = TIME_ZONE) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  })
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
  )
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  }
}

/**
 * Convierte una "hora de reloj" de Madrid (p. ej. 6 de enero a las 00:00) en un
 * instante absoluto (Date). Calcula el desfase horario real de esa fecha, así
 * que funciona igual en horario de invierno y de verano.
 */
export function zonedMidnightToDate(year, month, day, timeZone = TIME_ZONE) {
  const utcGuess = Date.UTC(year, month - 1, day)
  const p = getZonedParts(new Date(utcGuess), timeZone)
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  const offset = asIfUtc - utcGuess // desfase de Madrid respecto a UTC en ms
  return new Date(utcGuess - offset)
}

/**
 * Próximo Día de Reyes. Si hoy (en Madrid) ya es 6 de enero, `isToday` es true.
 * Se recalcula cada año automáticamente: no hay ninguna fecha fija en el código.
 */
export function getNextReyes(now = new Date()) {
  const { year, month, day } = getZonedParts(now)
  const isToday = month === 1 && day === 6
  const targetYear = month === 1 && day < 6 ? year : year + 1
  return {
    isToday,
    year: isToday ? year : targetYear,
    target: zonedMidnightToDate(targetYear, 1, 6),
  }
}

/** Descompone milisegundos en días, horas, minutos y segundos. */
export function splitDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}
