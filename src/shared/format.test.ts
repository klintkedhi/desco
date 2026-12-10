import { describe, expect, it } from 'vitest'
import { formatPlayers } from './format'

describe('formatPlayers', () => {
  it('mostra un intervallo', () => {
    expect(formatPlayers(2, 8)).toBe('2–8 giocatori')
  })

  it('mostra un numero fisso', () => {
    expect(formatPlayers(4, 4)).toBe('4 giocatori')
    expect(formatPlayers(1, 1)).toBe('1 giocatore')
  })

  it('gestisce un massimo illimitato', () => {
    expect(formatPlayers(4, Infinity)).toBe('Da 4 giocatori in su')
  })
})
