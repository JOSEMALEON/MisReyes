import { useRef, useState } from 'react'
import { CircleAlert, CircleCheck, Lock, Send } from 'lucide-react'
import {
  SUGGESTION_LIMITS as LIMITS,
  isSuggestionServiceConfigured,
  sendSuggestion,
} from '../services/suggestionService.js'

const MIN_FILL_TIME_MS = 3000 // un humano tarda más de 3 s en escribir
const COOLDOWN_MS = 30_000 // pausa entre envíos desde la misma página

/** Validación en el cliente. Devuelve un objeto { campo: mensaje }. */
function validate({ name, message }) {
  const errors = {}
  const n = name.trim()
  const m = message.trim()
  if (!n) errors.name = 'Escribe tu nombre.'
  else if (n.length < LIMITS.nameMin) errors.name = `Mínimo ${LIMITS.nameMin} caracteres.`
  if (!m) errors.message = 'Escribe tu sugerencia.'
  else if (m.length < LIMITS.messageMin) errors.message = `Mínimo ${LIMITS.messageMin} caracteres.`
  return errors
}

export default function SuggestionForm() {
  // Componente CONTROLADO: React es la «fuente de verdad» de cada campo.
  const [values, setValues] = useState({ name: '', message: '', website: '' })
  const [errors, setErrors] = useState({})
  // 'idle' | 'sending' | 'success' | 'error'
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')

  // useRef: datos que necesitamos recordar pero que no se pintan en pantalla.
  const firstInteractionAt = useRef(0)
  const lastSent = useRef({ signature: '', at: 0 })

  function handleChange(event) {
    const { name, value } = event.target
    if (!firstInteractionAt.current) firstInteractionAt.current = Date.now()
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
    if (status === 'success' || status === 'error') setStatus('idle')
  }

  async function handleSubmit(event) {
    event.preventDefault() // evitamos que el navegador recargue la página
    if (status === 'sending') return // evita envíos dobles

    const fieldErrors = validate(values)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    const now = Date.now()
    const signature = `${values.name.trim()}|${values.message.trim()}`

    if (now - firstInteractionAt.current < MIN_FILL_TIME_MS) {
      setStatus('error')
      setFeedback('Has sido muy rápido. Espera un par de segundos y vuelve a intentarlo.')
      return
    }
    if (signature === lastSent.current.signature) {
      setStatus('error')
      setFeedback('Ya has enviado esta misma sugerencia. ¡Gracias!')
      return
    }
    if (now - lastSent.current.at < COOLDOWN_MS) {
      setStatus('error')
      setFeedback('Espera unos segundos antes de enviar otra sugerencia.')
      return
    }

    setStatus('sending')
    setFeedback('')
    try {
      // await «pausa» esta función hasta que Formspree responda, sin bloquear la página.
      await sendSuggestion({
        name: values.name.trim(),
        message: values.message.trim(),
        honeypot: values.website,
      })
      lastSent.current = { signature, at: Date.now() }
      setValues({ name: '', message: '', website: '' })
      firstInteractionAt.current = 0
      setStatus('success')
      setFeedback('¡Muchas gracias por tu sugerencia! Los Reyes Magos ya están al corriente.')
    } catch (error) {
      setStatus('error')
      setFeedback(error.message)
    }
  }

  const sending = status === 'sending'
  const disabled = sending || !isSuggestionServiceConfigured

  return (
    <section id="sugerencias" className="section suggestions" aria-labelledby="suggestions-title">
      <div className="container suggestions__grid">
        <div className="suggestions__intro">
          <p className="eyebrow">Buzón real</p>
          <h2 id="suggestions-title" className="section-title">
            Sugerencias:
          </h2>
          <p className="section-lead">
            ¿Se te ocurre algún regalo que podría gustarme? ¡Déjame tu sugerencia!
          </p>
          <p className="privacy-note">
            <Lock size={15} aria-hidden="true" />
            Tu nombre y tu sugerencia se enviarán al propietario de la lista exclusivamente para
            gestionar las sugerencias de regalos. No se publican en esta web.
          </p>
        </div>

        <form className="suggestion-form glass" onSubmit={handleSubmit} noValidate>
          <div className={`field ${errors.name ? 'has-error' : ''}`}>
            <label htmlFor="sg-name">
              Tu nombre <span aria-hidden="true">*</span>
            </label>
            <input
              id="sg-name"
              name="name"
              type="text"
              autoComplete="given-name"
              required
              maxLength={LIMITS.nameMax}
              value={values.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'sg-name-error' : undefined}
              disabled={sending}
            />
            {errors.name && (
              <p id="sg-name-error" className="field__error">
                {errors.name}
              </p>
            )}
          </div>

          <div className={`field ${errors.message ? 'has-error' : ''}`}>
            <label htmlFor="sg-message">
              Tu sugerencia <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="sg-message"
              name="message"
              rows={5}
              required
              maxLength={LIMITS.messageMax}
              value={values.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={`sg-message-count${errors.message ? ' sg-message-error' : ''}`}
              disabled={sending}
            />
            <div className="field__foot">
              {errors.message ? (
                <p id="sg-message-error" className="field__error">
                  {errors.message}
                </p>
              ) : (
                <span />
              )}
              <span id="sg-message-count" className="field__count">
                {values.message.length}/{LIMITS.messageMax}
              </span>
            </div>
          </div>

          {/* Campo trampa anti-spam: invisible para personas, visible para bots */}
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="sg-website">No rellenes este campo</label>
            <input
              id="sg-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-gold suggestion-form__submit" disabled={disabled}>
            {sending ? <span className="spinner" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
            {sending ? 'Enviando…' : 'Enviar sugerencia'}
          </button>

          <div aria-live="polite" className="form-feedback-region">
            {!isSuggestionServiceConfigured && (
              <p className="form-feedback form-feedback--error">
                <CircleAlert size={18} aria-hidden="true" />
                El buzón de sugerencias aún no está configurado.
              </p>
            )}
            {status === 'success' && (
              <p className="form-feedback form-feedback--success">
                <CircleCheck size={18} aria-hidden="true" />
                {feedback}
              </p>
            )}
            {status === 'error' && (
              <p className="form-feedback form-feedback--error" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                {feedback}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
