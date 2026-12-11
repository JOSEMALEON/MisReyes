/**
 * useCountdown — devuelve el tiempo que falta para el próximo 6 de enero
 * (zona Europe/Madrid) y se actualiza cada segundo.
 */
import { useEffect, useState } from 'react'
import { getNextReyes, splitDuration } from '../utils/reyesDate.js'

function compute() {
  const now = new Date()
  const { target, isToday, year } = getNextReyes(now)
  return { ...splitDuration(target - now), isToday, year, target }
}

export function useCountdown() {
  // Pasamos una FUNCIÓN a useState para que el cálculo inicial solo se haga una vez.
  const [time, setTime] = useState(compute)

  useEffect(() => {
    // Creamos el temporizador cuando el componente aparece en pantalla…
    const intervalId = setInterval(() => setTime(compute()), 1000)
    // …y lo destruimos cuando desaparece. Sin esta limpieza, el temporizador
    // seguiría funcionando y consumiendo recursos (fuga de memoria).
    return () => clearInterval(intervalId)
  }, [])

  return time
}
