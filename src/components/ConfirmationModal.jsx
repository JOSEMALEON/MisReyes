import { useEffect, useRef } from 'react'
import { Gift, RotateCcw } from 'lucide-react'

/**
 * Ventana de confirmación personalizada basada en el elemento nativo <dialog>.
 * <dialog> + showModal() nos da gratis: foco atrapado dentro, cierre con Esc,
 * fondo inerte y buena accesibilidad, con un diseño 100 % nuestro.
 */
export default function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel,
  tone = 'confirm',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null)

  // Sincronizamos la prop `open` con el estado real del <dialog> del DOM.
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function handleCancel(event) {
    event.preventDefault() // controlamos el cierre desde React
    if (!busy) onCancel()
  }

  // Clic en el fondo oscuro (fuera de la caja) → cancelar
  function handleBackdropClick(event) {
    if (event.target === dialogRef.current && !busy) onCancel()
  }

  const Icon = tone === 'revert' ? RotateCcw : Gift

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal--${tone}`}
      aria-labelledby="modal-title"
      aria-describedby="modal-desc"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="modal__box">
        <span className="modal__icon" aria-hidden="true">
          <Icon size={26} />
        </span>
        <h2 id="modal-title" className="modal__title">
          {title}
        </h2>
        <p id="modal-desc" className="modal__desc">
          {description}
        </p>
        <div className="modal__actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancelar
          </button>
          <button
            type="button"
            className={`btn ${tone === 'revert' ? 'btn-gold' : 'btn-emerald'}`}
            onClick={onConfirm}
            disabled={busy}
            autoFocus
          >
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? 'Guardando…' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
