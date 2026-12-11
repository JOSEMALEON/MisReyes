import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }

/**
 * Zona de notificaciones. `aria-live` hace que los lectores de pantalla
 * anuncien los mensajes nuevos sin mover el foco.
 */
export default function ToastRegion({ toasts, onDismiss }) {
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] ?? Info
        return (
          <div key={toast.id} className={`toast toast--${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
            <Icon size={20} aria-hidden="true" className="toast__icon" />
            <div className="toast__body">
              <p className="toast__title">{toast.title}</p>
              {toast.message && <p className="toast__msg">{toast.message}</p>}
            </div>
            <button type="button" className="toast__close" onClick={() => onDismiss(toast.id)} aria-label="Cerrar aviso">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
