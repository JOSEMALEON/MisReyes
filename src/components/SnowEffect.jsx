import { useEffect, useRef } from 'react'

/**
 * Nieve sutil dibujada en un <canvas>.
 * - No intercepta clics (pointer-events: none).
 * - Se pausa cuando la pestaña no está visible (ahorra batería).
 * - No se activa si el usuario prefiere movimiento reducido.
 * - Pocos copos y menos aún en pantallas pequeñas.
 */
export default function SnowEffect() {
  // useRef nos da acceso directo al elemento <canvas> del DOM.
  const canvasRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduceMotion.matches) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0
    let flakes = []
    let frameId = 0

    function createFlake(randomY = true) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        r: Math.random() * 1.6 + 0.6,
        speed: Math.random() * 0.35 + 0.18,
        drift: Math.random() * 0.6 - 0.3,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.25,
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = width < 640 ? 28 : 60
      flakes = Array.from({ length: count }, () => createFlake())
    }

    function draw() {
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        f.phase += 0.01
        f.y += f.speed
        f.x += f.drift * 0.3 + Math.sin(f.phase) * 0.2
        if (f.y > height + 10) Object.assign(f, createFlake(false))
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(245, 247, 252, ${f.alpha})`
        ctx.fill()
      }
      frameId = requestAnimationFrame(draw)
    }

    function handleVisibility() {
      cancelAnimationFrame(frameId)
      if (document.visibilityState === 'visible') frameId = requestAnimationFrame(draw)
    }

    resize()
    frameId = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', handleVisibility)

    // Limpieza: detenemos la animación y quitamos los listeners.
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />
}
