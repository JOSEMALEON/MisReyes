/**
 * useToasts — pequeña cola de notificaciones temporales.
 * notify({ type: 'success' | 'info' | 'error', title, message })
 */
import { useCallback, useRef, useState } from 'react'

const DURATION_MS = 5000

export function useToasts() {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1) // useRef guarda un valor que NO provoca re-render

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback(
    (toast) => {
      const id = nextId.current++
      // Máximo 3 avisos a la vez para no tapar la pantalla
      setToasts((list) => [...list.slice(-2), { id, type: 'info', ...toast }])
      setTimeout(() => dismiss(id), toast.duration ?? DURATION_MS)
    },
    [dismiss],
  )

  return { toasts, notify, dismiss }
}
