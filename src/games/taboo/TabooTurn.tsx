import { useEffect, useRef, useState } from 'react'
import { playSound } from '../../shared/sound/sounds'
import { TimerDisplay } from '../../shared/timer/TimerDisplay'
import { useCountdown } from '../../shared/timer/useCountdown'
import { CARDS } from './cards'
import { turnPassesLeft, turnPoints, type Outcome, type TurnEndReason, type TurnState } from './match'
import { formatPassesLeft, type PassScope } from './passes'

interface TabooTurnProps {
  turn: TurnState
  seconds: number
  teamName: string
  playerName: string
  color: string
  passScope: PassScope
  /** La carta mostrata era già uscita in una partita precedente. */
  alreadySeen: boolean
  /** Chiamato appena una carta compare sullo schermo (conta come uscita). */
  onCardShown: (card: number) => void
  onMark: (outcome: Outcome) => void
  onUndo: () => void
  onEnd: (reason: TurnEndReason) => void
}

const SOUND_FOR: Record<Outcome, 'correct' | 'wrong' | 'skip'> = { correct: 'correct', taboo: 'wrong', pass: 'skip' }

export function TabooTurn({
  turn,
  seconds,
  teamName,
  playerName,
  color,
  passScope,
  alreadySeen,
  onCardShown,
  onMark,
  onUndo,
  onEnd,
}: TabooTurnProps) {
  const countdown = useCountdown({ durationMs: seconds * 1000, autoStart: true, onExpire: () => onEnd('time') })
  const [lastOutcome, setLastOutcome] = useState<Outcome | null>(null)

  // Una carta conta come uscita appena compare sullo schermo.
  const onCardShownRef = useRef(onCardShown)
  useEffect(() => {
    onCardShownRef.current = onCardShown
  })
  const shownCard = turn.current
  useEffect(() => {
    if (shownCard !== null) onCardShownRef.current(shownCard)
  }, [shownCard])

  const passesLeft = turnPassesLeft(turn)
  const points = turnPoints(turn.log)
  const active = countdown.running && !countdown.expired && turn.current !== null
  const card = turn.current === null ? null : CARDS[turn.current]

  const mark = (outcome: Outcome) => {
    if (!active) return
    if (outcome === 'pass' && passesLeft <= 0) return
    playSound(SOUND_FOR[outcome])
    setLastOutcome(outcome)
    onMark(outcome)
  }

  // Scorciatoie da tastiera (utile su computer): → presa, ← taboo, ↓ passo.
  const markRef = useRef(mark)
  useEffect(() => {
    markRef.current = mark
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') markRef.current('correct')
      else if (e.key === 'ArrowLeft') markRef.current('taboo')
      else if (e.key === 'ArrowDown') markRef.current('pass')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section className="taboo-turn" aria-label={`Turno di ${playerName}`}>
      <div className="taboo-turn__top">
        <span className="taboo-turn__who" style={{ color }}>
          {teamName} · {playerName}
        </span>
        <span className="taboo-turn__points" aria-label={`${points} punti in questo turno`}>
          {points >= 0 ? '+' : ''}
          {points}
        </span>
      </div>

      <TimerDisplay countdown={countdown} showPause={false} />

      {card && (
        <article
          key={turn.current}
          className={`taboo-card${lastOutcome ? ` taboo-card--after-${lastOutcome}` : ''}`}
          aria-live="polite"
        >
          <div className="taboo-card__head">
            <small>{alreadySeen ? 'Fai indovinare · già uscita' : 'Fai indovinare'}</small>
            <span className="taboo-card__word">{card.w}</span>
          </div>
          <ul className="taboo-card__forbidden" aria-label="Parole proibite">
            {card.f.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </article>
      )}

      <div className="taboo-actions">
        <button type="button" className="taboo-action taboo-action--taboo" disabled={!active} onClick={() => mark('taboo')}>
          <b>Taboo</b>
          <span>−1</span>
        </button>
        <button
          type="button"
          className="taboo-action taboo-action--pass"
          disabled={!active || passesLeft <= 0}
          onClick={() => mark('pass')}
        >
          <b>Passo</b>
          <span>{formatPassesLeft(passesLeft, passScope)}</span>
        </button>
        <button type="button" className="taboo-action taboo-action--correct" disabled={!active} onClick={() => mark('correct')}>
          <b>Presa!</b>
          <span>+1</span>
        </button>
      </div>

      <div className="taboo-turn__secondary">
        <button type="button" className="btn btn--ghost" onClick={countdown.pause} disabled={!countdown.running}>
          ⏸ Pausa
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={turn.log.length === 0 || !active}
          onClick={() => {
            setLastOutcome(null)
            onUndo()
          }}
        >
          ↶ Annulla ultima
        </button>
      </div>

      {!countdown.running && !countdown.expired && (
        <div className="taboo-paused" role="dialog" aria-modal="true" aria-labelledby="taboo-paused-title">
          <h2 id="taboo-paused-title">In pausa</h2>
          <p>La carta è nascosta.</p>
          <button type="button" className="btn btn--primary btn--block" onClick={countdown.start} autoFocus>
            ▶ Riprendi
          </button>
          <button type="button" className="btn btn--ghost btn--block taboo-paused__close" onClick={() => onEnd('closed')}>
            Chiudi il turno
          </button>
        </div>
      )}
    </section>
  )
}
