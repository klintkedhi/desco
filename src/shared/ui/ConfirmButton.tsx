import { useState } from 'react'

interface ConfirmButtonProps {
  label: string
  /** Domanda mostrata dopo il primo tocco. */
  question: string
  confirmLabel: string
  onConfirm: () => void | Promise<void>
  className?: string
}

/** Pulsante per azioni irreversibili: chiede conferma sulla pagina, senza finestre del browser. */
export function ConfirmButton({ label, question, confirmLabel, onConfirm, className = 'btn btn--ghost' }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <button type="button" className={className} onClick={() => setAsking(true)}>
        {label}
      </button>
    )
  }

  return (
    <div className="confirm" role="group" aria-label={question}>
      <p className="confirm__question">{question}</p>
      <div className="confirm__actions">
        <button type="button" className="btn btn--ghost" onClick={() => setAsking(false)} disabled={busy} autoFocus>
          Annulla
        </button>
        <button
          type="button"
          className="btn btn--danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await onConfirm()
              setAsking(false)
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? 'Attendi…' : confirmLabel}
        </button>
      </div>
    </div>
  )
}
