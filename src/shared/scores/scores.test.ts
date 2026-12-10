import { describe, expect, it } from 'vitest'
import { addPoints, createScores, formatPoints, getStandings, getWinners, winnerMessage } from './scores'

const teams = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

describe('punteggi', () => {
  it('parte da zero e somma i punti', () => {
    let s = createScores(teams)
    expect(s).toEqual({ a: 0, b: 0, c: 0 })
    s = addPoints(s, 'b', 2)
    s = addPoints(s, 'b', -1)
    expect(s.b).toBe(1)
  })

  it('ordina la classifica con posizioni a pari merito', () => {
    const standings = getStandings(teams, { a: 3, b: 5, c: 3 })
    expect(standings.map((s) => [s.team.id, s.rank])).toEqual([
      ['b', 1],
      ['a', 2],
      ['c', 2],
    ])
  })

  it('trova il vincitore o il pareggio', () => {
    expect(getWinners(teams, { a: 1, b: 4, c: 2 })).toEqual([{ id: 'b' }])
    expect(getWinners(teams, { a: 4, b: 4, c: 2 })).toEqual([{ id: 'a' }, { id: 'b' }])
  })

  it('scrive il messaggio di fine partita', () => {
    expect(winnerMessage(['Rossi'])).toBe('Vince Rossi!')
    expect(winnerMessage(['Rossi', 'Blu'])).toBe('Pareggio tra Rossi e Blu!')
    expect(winnerMessage(['A', 'B', 'C'])).toBe('Pareggio tra A, B e C!')
  })

  it('formatta i punti', () => {
    expect(formatPoints(1)).toBe('1 punto')
    expect(formatPoints(-1)).toBe('-1 punto')
    expect(formatPoints(0)).toBe('0 punti')
  })
})
