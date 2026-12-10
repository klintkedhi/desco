import type { ReactNode } from 'react'
import { unlockAudio } from '../sound/sounds'
import './PassPhone.css'

interface PassPhoneProps {
  /** Chi deve prendere il telefono. */
  playerName: string
  /** Squadra del giocatore, se si gioca a squadre. */
  teamName?: string
  /** Colore della squadra. */
  color?: string
  /** Riga sopra il nome, es. "Giro 2 · Turno 3 di 6". */
  caption?: string
  /** Contenuto aggiuntivo (es. il tabellone). */
  children?: ReactNode
  readyLabel?: string
  onReady: () => void
}

/**
 * Schermata tra un turno e l'altro: nasconde il turno precedente e chiede di
 * passare il telefono. Il pulsante sblocca anche l'audio (gesto dell'utente).
 */
export function PassPhone({
  playerName,
  teamName,
  color,
  caption,
  children,
  readyLabel = 'Ci sono, inizia',
  onReady,
}: PassPhoneProps) {
  return (
    <section className="pass-phone" aria-labelledby="pass-phone-title">
      {caption && <p className="muted pass-phone__caption">{caption}</p>}
      <p className="pass-phone__icon" aria-hidden="true">
        📱
      </p>
      <h2 id="pass-phone-title" className="pass-phone__title">
        <span className="pass-phone__lead">Passa il telefono a</span>
        <span className="pass-phone__name">{playerName}</span>
      </h2>
      {teamName && (
        <p className="pass-phone__team" style={color ? { color } : undefined}>
          {teamName}
        </p>
      )}

      {children}

      <button
        type="button"
        className="btn btn--primary btn--block"
        onClick={() => {
          unlockAudio()
          onReady()
        }}
      >
        {readyLabel}
      </button>
    </section>
  )
}
