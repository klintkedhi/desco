import { useCallback, useEffect, useRef, useState } from 'react'
import { playSound } from '../sound/sounds'
import {
  createTimer,
  getRemaining,
  isRunning,
  pauseTimer,
  secondsLeft,
  shouldBeep,
  startTimer,
  type TimerState,
} from './timer'

interface UseCountdownOptions {
  durationMs: number
  /** Chiamato una volta quando il tempo finisce. */
  onExpire?: () => void
  /** Bip negli ultimi 5 secondi e suono di fine tempo (predefinito: true). */
  sounds?: boolean
  /** Parte subito (predefinito: false). */
  autoStart?: boolean
}

const TICK_MS = 100

/** Conto alla rovescia con pausa, bip finali e suono di fine tempo. */
export function useCountdown({ durationMs, onExpire, sounds = true, autoStart = false }: UseCountdownOptions) {
  const [timer, setTimer] = useState<TimerState>(() =>
    autoStart ? startTimer(createTimer(durationMs), performance.now()) : createTimer(durationMs),
  )
  const [now, setNow] = useState(() => performance.now())
  const lastSecond = useRef(secondsLeft(durationMs))
  const expiredFired = useRef(false)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  const running = isRunning(timer)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setNow(performance.now()), TICK_MS)
    return () => window.clearInterval(id)
  }, [running])

  const remainingMs = getRemaining(timer, now)
  const seconds = secondsLeft(remainingMs)

  useEffect(() => {
    const previous = lastSecond.current
    lastSecond.current = seconds
    if (!running) return

    if (remainingMs <= 0) {
      if (expiredFired.current) return
      expiredFired.current = true
      setTimer((t) => pauseTimer(t, performance.now()))
      if (sounds) playSound('timeUp')
      onExpireRef.current?.()
      return
    }
    if (sounds && shouldBeep(previous, seconds)) playSound('beep')
  }, [seconds, remainingMs, running, sounds])

  const start = useCallback(() => {
    const t = performance.now()
    setNow(t)
    setTimer((s) => startTimer(s, t))
  }, [])

  const pause = useCallback(() => {
    const t = performance.now()
    setNow(t)
    setTimer((s) => pauseTimer(s, t))
  }, [])

  const reset = useCallback(
    (newDurationMs: number = durationMs) => {
      expiredFired.current = false
      lastSecond.current = secondsLeft(newDurationMs)
      setNow(performance.now())
      setTimer(createTimer(newDurationMs))
    },
    [durationMs],
  )

  return {
    remainingMs,
    seconds,
    durationMs: timer.durationMs,
    running,
    expired: remainingMs <= 0,
    start,
    pause,
    toggle: running ? pause : start,
    reset,
  }
}

export type Countdown = ReturnType<typeof useCountdown>
