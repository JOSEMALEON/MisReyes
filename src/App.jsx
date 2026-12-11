import { useMemo, useState } from 'react'
import ConfirmationModal from './components/ConfirmationModal.jsx'
import Footer from './components/Footer.jsx'
import GiftSection from './components/GiftSection.jsx'
import GiftStats from './components/GiftStats.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import SnowEffect from './components/SnowEffect.jsx'
import SuggestionForm from './components/SuggestionForm.jsx'
import ToastRegion from './components/Toast.jsx'
import { useGifts } from './hooks/useGifts.js'
import { useToasts } from './hooks/useToasts.js'
import { computeStats } from './utils/giftLogic.js'

/** Textos de la ventana de confirmación según el cambio solicitado. */
function describeChange({ gift, next }) {
  const increasing = next > gift.purchased
  if (gift.quantity > 1) {
    return increasing
      ? {
          tone: 'confirm',
          title: '¿Has comprado una unidad?',
          description: `«${gift.name}»: pasará de ${gift.purchased} a ${next} de ${gift.quantity} unidades compradas.`,
          confirmLabel: 'Sí, marcar una unidad',
        }
      : {
          tone: 'revert',
          title: '¿Desmarcar una unidad?',
          description: `«${gift.name}»: pasará de ${gift.purchased} a ${next} de ${gift.quantity} unidades compradas.`,
          confirmLabel: 'Sí, desmarcar',
        }
  }
  return increasing
    ? {
        tone: 'confirm',
        title: '¿Marcar como comprado?',
        description:
          gift.alternatives.length > 0
            ? `«${gift.name}» quedará cubierto con cualquiera de sus ${gift.alternatives.length} opciones. Todas las personas verán que ya está comprado.`
            : `«${gift.name}» aparecerá como comprado para todas las personas que visiten la lista.`,
        confirmLabel: 'Sí, lo he comprado',
      }
    : {
        tone: 'revert',
        title: '¿Marcar como disponible?',
        description: `«${gift.name}» volverá a aparecer como disponible para todo el mundo.`,
        confirmLabel: 'Sí, está disponible',
      }
}

const FAILURE_MESSAGES = {
  conflict: {
    type: 'info',
    title: 'El estado acaba de cambiar',
    message: 'Otra persona ha modificado este regalo hace un momento. Te mostramos el estado actualizado.',
  },
  rate_limited: {
    type: 'error',
    title: 'Demasiados cambios seguidos',
    message: 'Por seguridad hay un límite de cambios. Espera unos minutos y vuelve a intentarlo.',
  },
  not_found: {
    type: 'error',
    title: 'Regalo no registrado',
    message: 'Este regalo todavía no está dado de alta en la base de datos.',
  },
  network: {
    type: 'error',
    title: 'No se ha podido guardar',
    message: 'Revisa tu conexión a internet e inténtalo de nuevo.',
  },
}

export default function App() {
  const { gifts, loadState, liveStatus, pendingIds, changePurchased, retry } = useGifts()
  const { toasts, notify, dismiss } = useToasts()

  // Cambio pendiente de confirmar: { gift, next } o null
  const [pendingChange, setPendingChange] = useState(null)
  const [saving, setSaving] = useState(false)

  const stats = useMemo(() => computeStats(gifts), [gifts])

  async function handleConfirm() {
    const { gift, next } = pendingChange
    setSaving(true)
    const result = await changePurchased(gift.id, gift.purchased, next)
    setSaving(false)
    setPendingChange(null)

    if (result.ok) {
      const done = next === gift.quantity
      notify({
        type: 'success',
        title: next > gift.purchased ? (done ? '¡Regalo marcado como comprado!' : 'Unidad marcada') : 'Cambio guardado',
        message: done ? 'Gracias por tu regalo. Los Reyes Magos toman nota ✨' : `«${gift.name}» actualizado.`,
      })
    } else {
      notify(FAILURE_MESSAGES[result.reason] ?? FAILURE_MESSAGES.network)
    }
  }

  const modal = pendingChange ? describeChange(pendingChange) : null
  const headerStatus = loadState === 'unconfigured' ? 'unconfigured' : liveStatus

  return (
    <>
      <a className="skip-link" href="#lista">
        Saltar a la lista de regalos
      </a>
      <div className="sky" aria-hidden="true" />
      <SnowEffect />

      <Header liveStatus={headerStatus} />

      <main>
        <Hero />
        <div className="container">
          <GiftStats stats={stats} loading={loadState === 'loading'} />
        </div>
        <GiftSection
          gifts={gifts}
          loadState={loadState}
          pendingIds={pendingIds}
          onRequestChange={(gift, next) => setPendingChange({ gift, next })}
          onRetry={retry}
        />
        <SuggestionForm />
      </main>

      <Footer />

      <ConfirmationModal
        open={Boolean(pendingChange)}
        busy={saving}
        tone={modal?.tone}
        title={modal?.title}
        description={modal?.description}
        confirmLabel={modal?.confirmLabel}
        onConfirm={handleConfirm}
        onCancel={() => setPendingChange(null)}
      />
      <ToastRegion toasts={toasts} onDismiss={dismiss} />
    </>
  )
}
