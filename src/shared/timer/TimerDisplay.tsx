import { unlockAudio } from '../sound/sounds'
import { formatClock, WARNING_SECONDS } from './timer'
import type { Countdown } from './useCountdown'
import './TimerDisplay.css'

interface TimerDisplayProps {
  countdown: Countdown
  /** Mostra il pulsante pausa/riprendi (predefinito: true). */
  showPause?: boolean
}

/** Tempo rimasto con barra di avanzamento e pulsante di pausa. */
export function TimerDisplay({ countdown, showPause = true }: TimerDisplayProps) {
  const { remainingMs, durationMs, running, expired, seconds } = countdown
  const fraction = durationMs > 0 ? remainingMs / durationMs : 0
  const warning = !expired && seconds <= WARNING_SECONDS

  return (
    <div className={`timer${warning ? ' timer--warning' : ''}${expired ? ' timer--expired' : ''}`}>
      <div className="timer__row">
        <span className="timer__clock" role="timer" aria-live="off">
          {formatClock(remainingMs)}
        </span>
        {showPause && !expired && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              unlockAudio()
              countdown.toggle()
            }}
          >
            {running ? '⏸ Pausa' : '▶ Riprendi'}
          </button>
        )}
      </div>
      <div className="timer__bar" aria-hidden="true">
        <div className="timer__fill" style={{ transform: `scaleX(${fraction})` }} />
      </div>
    </div>
  )
}
