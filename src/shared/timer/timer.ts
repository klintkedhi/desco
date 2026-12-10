/**
 * Timer a conto alla rovescia, come funzioni pure.
 * Il tempo è calcolato dai timestamp (`now`, in ms), non contando i tick:
 * resta preciso anche se il browser rallenta gli intervalli.
 */

export interface TimerState {
  durationMs: number
  /** Tempo rimasto al momento dell'ultima pausa (o all'inizio). */
  remainingMs: number
  /** Istante dell'ultimo avvio; null se il timer è fermo. */
  startedAt: number | null
}

/** Secondi finali in cui suona il bip di avviso. */
export const WARNING_SECONDS = 5

export function createTimer(durationMs: number): TimerState {
  return { durationMs, remainingMs: durationMs, startedAt: null }
}

export function isRunning(state: TimerState): boolean {
  return state.startedAt !== null
}

export function getRemaining(state: TimerState, now: number): number {
  if (state.startedAt === null) return state.remainingMs
  return Math.max(0, state.remainingMs - (now - state.startedAt))
}

export function isExpired(state: TimerState, now: number): boolean {
  return getRemaining(state, now) <= 0
}

export function startTimer(state: TimerState, now: number): TimerState {
  if (state.startedAt !== null || state.remainingMs <= 0) return state
  return { ...state, startedAt: now }
}

export function pauseTimer(state: TimerState, now: number): TimerState {
  if (state.startedAt === null) return state
  return { ...state, remainingMs: getRemaining(state, now), startedAt: null }
}

/** Secondi da mostrare (arrotondati per eccesso: 4,2 s → 5). */
export function secondsLeft(remainingMs: number): number {
  return Math.ceil(remainingMs / 1000)
}

/** true se passando da `previous` a `current` secondi va suonato il bip di avviso. */
export function shouldBeep(previous: number, current: number): boolean {
  return current < previous && current >= 1 && current <= WARNING_SECONDS
}

/** "1:05", "0:09". */
export function formatClock(remainingMs: number): string {
  const total = secondsLeft(remainingMs)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
