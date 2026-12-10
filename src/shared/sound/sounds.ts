/**
 * Suoni di base generati con Web Audio (nessun file audio da scaricare).
 *
 * I browser mobili sbloccano l'audio solo dopo un tocco dell'utente:
 * chiama unlockAudio() dentro il gestore di un pulsante (es. "Inizia")
 * prima che servano suoni automatici come i bip del timer.
 */

export type SoundName = 'beep' | 'correct' | 'wrong' | 'skip' | 'timeUp'

interface Note {
  /** Frequenza in Hz. */
  freq: number
  /** Inizio, in secondi dall'avvio del suono. */
  at: number
  /** Durata in secondi. */
  dur: number
  type?: OscillatorType
  volume?: number
  /** Frequenza finale (glissando). */
  to?: number
}

const SOUNDS: Record<SoundName, Note[]> = {
  beep: [{ freq: 880, at: 0, dur: 0.09, type: 'square', volume: 0.12 }],
  correct: [
    { freq: 660, at: 0, dur: 0.1, type: 'triangle', volume: 0.3 },
    { freq: 990, at: 0.09, dur: 0.18, type: 'triangle', volume: 0.3 },
  ],
  wrong: [{ freq: 220, to: 130, at: 0, dur: 0.3, type: 'sawtooth', volume: 0.14 }],
  skip: [{ freq: 440, to: 380, at: 0, dur: 0.12, type: 'triangle', volume: 0.22 }],
  timeUp: [
    { freq: 523, at: 0, dur: 0.16, type: 'square', volume: 0.14 },
    { freq: 392, at: 0.18, dur: 0.16, type: 'square', volume: 0.14 },
    { freq: 262, at: 0.36, dur: 0.45, type: 'square', volume: 0.14 },
  ],
}

const ENABLED_KEY = 'desco:suoni'

let context: AudioContext | null = null
let enabled = readEnabled()

function readEnabled(): boolean {
  try {
    return localStorage.getItem(ENABLED_KEY) !== 'off'
  } catch {
    return true
  }
}

function getContext(): AudioContext | null {
  if (context) return context
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

/** Da chiamare dentro un gestore di tocco/click: sblocca l'audio sui browser mobili. */
export function unlockAudio(): void {
  const ctx = getContext()
  if (ctx && ctx.state === 'suspended') void ctx.resume()
}

export function isSoundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(value: boolean): void {
  enabled = value
  try {
    if (value) localStorage.removeItem(ENABLED_KEY)
    else localStorage.setItem(ENABLED_KEY, 'off')
  } catch {
    // ignora: vale solo per questa sessione
  }
}

export function playSound(name: SoundName): void {
  if (!enabled) return
  const ctx = getContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()

  const start = ctx.currentTime + 0.01
  for (const note of SOUNDS[name]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const t0 = start + note.at
    const t1 = t0 + note.dur
    const volume = note.volume ?? 0.2

    osc.type = note.type ?? 'sine'
    osc.frequency.setValueAtTime(note.freq, t0)
    if (note.to) osc.frequency.exponentialRampToValueAtTime(note.to, t1)

    // Attacco e rilascio brevi per evitare "click"
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t1)

    osc.connect(gain).connect(ctx.destination)
    osc.start(t0)
    osc.stop(t1 + 0.02)
  }
}
