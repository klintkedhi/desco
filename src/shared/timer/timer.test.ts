import { describe, expect, it } from 'vitest'
import {
  createTimer,
  formatClock,
  getRemaining,
  isExpired,
  isRunning,
  pauseTimer,
  secondsLeft,
  shouldBeep,
  startTimer,
} from './timer'

describe('timer', () => {
  it('scorre solo quando è avviato', () => {
    let t = createTimer(10_000)
    expect(getRemaining(t, 5_000)).toBe(10_000)
    t = startTimer(t, 1_000)
    expect(isRunning(t)).toBe(true)
    expect(getRemaining(t, 4_000)).toBe(7_000)
  })

  it('si mette in pausa e riprende da dove era', () => {
    let t = startTimer(createTimer(10_000), 0)
    t = pauseTimer(t, 3_000)
    expect(isRunning(t)).toBe(false)
    expect(getRemaining(t, 99_000)).toBe(7_000)
    t = startTimer(t, 100_000)
    expect(getRemaining(t, 102_000)).toBe(5_000)
  })

  it('scade e non va sotto zero', () => {
    const t = startTimer(createTimer(2_000), 0)
    expect(isExpired(t, 1_999)).toBe(false)
    expect(isExpired(t, 2_000)).toBe(true)
    expect(getRemaining(t, 9_000)).toBe(0)
    expect(startTimer(pauseTimer(t, 9_000), 10_000).startedAt).toBeNull()
  })

  it('bip solo negli ultimi 5 secondi, una volta per secondo', () => {
    expect(shouldBeep(7, 6)).toBe(false)
    expect(shouldBeep(6, 5)).toBe(true)
    expect(shouldBeep(2, 1)).toBe(true)
    expect(shouldBeep(1, 0)).toBe(false)
    expect(shouldBeep(3, 3)).toBe(false)
  })

  it('formatta il tempo', () => {
    expect(secondsLeft(4_200)).toBe(5)
    expect(formatClock(65_000)).toBe('1:05')
    expect(formatClock(9_001)).toBe('0:10')
    expect(formatClock(0)).toBe('0:00')
  })
})
