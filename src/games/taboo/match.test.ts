import { describe, expect, it } from 'vitest'
import { createDefaultTeams } from '../../shared/teams/teams'
import { cardsLeft } from './deck'
import { seeded } from './test-utils'
import {
  beginTurn,
  confirmTurn,
  correctEntry,
  endMatch,
  endTurn,
  markCard,
  nextOutcome,
  startMatch,
  turnPoints,
  undoLast,
  type MatchConfig,
  type MatchState,
} from './match'

const teams = createDefaultTeams()
const config: MatchConfig = { teams, rounds: 2, passRules: { limit: 2, scope: 'turn' } }

function start(cardCount = 100): MatchState {
  return startMatch(config, cardCount, seeded(42))
}

describe('turno', () => {
  it('Presa +1, Taboo −1, Passo 0', () => {
    let s = beginTurn(start(), config)
    s = markCard(s, 'correct')
    s = markCard(s, 'correct')
    s = markCard(s, 'taboo')
    s = markCard(s, 'pass')
    expect(turnPoints(s.turn!.log)).toBe(1)
  })

  it('ogni risultato mostra una carta nuova', () => {
    let s = beginTurn(start(), config)
    const first = s.turn!.current
    s = markCard(s, 'correct')
    expect(s.turn!.current).not.toBe(first)
    expect(s.turn!.log[0].card).toBe(first)
  })

  it('"Annulla ultima" ripristina la carta precedente e rimette quella mostrata nel mazzo', () => {
    let s = beginTurn(start(), config)
    const first = s.turn!.current
    s = markCard(s, 'taboo')
    const second = s.turn!.current
    const left = cardsLeft(s.deck)
    s = undoLast(s)
    expect(s.turn!.current).toBe(first)
    expect(s.turn!.log).toEqual([])
    expect(cardsLeft(s.deck)).toBe(left + 1)
    s = markCard(s, 'correct')
    expect(s.turn!.current).toBe(second)
  })

  it('"Annulla ultima" senza risultati non fa nulla', () => {
    const s = beginTurn(start(), config)
    expect(undoLast(s)).toBe(s)
  })

  it('a turno chiuso non si possono più segnare carte', () => {
    const s = endTurn(markCard(beginTurn(start(), config), 'correct'), 'time')
    expect(s.phase).toBe('summary')
    expect(s.turn!.endReason).toBe('time')
    expect(markCard(s, 'correct')).toBe(s)
    expect(undoLast(s)).toBe(s)
  })
})

describe('riepilogo', () => {
  it('toccare un risultato lo corregge: Presa → Taboo → Passo → Presa', () => {
    expect(nextOutcome('correct', true)).toBe('taboo')
    expect(nextOutcome('taboo', true)).toBe('pass')
    expect(nextOutcome('pass', true)).toBe('correct')
    expect(nextOutcome('taboo', false)).toBe('correct')
  })

  it('le correzioni cambiano i punti del turno', () => {
    let s = markCard(beginTurn(start(), config), 'correct')
    s = endTurn(s, 'closed')
    s = correctEntry(s, 0)
    expect(s.turn!.log[0].outcome).toBe('taboo')
    expect(turnPoints(s.turn!.log)).toBe(-1)
  })

  it('il Passo non viene proposto se i passi sono finiti', () => {
    let s = beginTurn(start(), config)
    s = markCard(s, 'pass')
    s = markCard(s, 'pass')
    s = markCard(s, 'taboo')
    s = endTurn(s, 'time')
    s = correctEntry(s, 2)
    expect(s.turn!.log[2].outcome).toBe('correct')
  })

  it('confermando, i punti vanno alla squadra di turno', () => {
    let s = markCard(markCard(beginTurn(start(), config), 'correct'), 'correct')
    s = confirmTurn(endTurn(s, 'time'), config)
    expect(s.scores[teams[0].id]).toBe(2)
    expect(s.scores[teams[1].id]).toBe(0)
    expect(s.phase).toBe('handoff')
    expect(s.turnIndex).toBe(1)
  })
})

describe('partita', () => {
  it('nessuna carta si ripete nella stessa partita, nemmeno tra squadre diverse', () => {
    let s = start()
    const seen: number[] = []
    // 2 giri × 4 turni, alternando squadre, con presa, passo, taboo e annulla
    while (s.phase !== 'over') {
      s = beginTurn(s, config)
      seen.push(s.turn!.current!)
      for (const o of ['correct', 'pass', 'taboo', 'correct'] as const) {
        s = markCard(s, o)
        seen.push(s.turn!.current!)
      }
      s = undoLast(s) // la carta mostrata torna nel mazzo: non è "vista"
      seen.pop()
      s = confirmTurn(endTurn(s, 'time'), config)
    }
    expect(seen).toHaveLength(8 * 4)
    expect(new Set(seen).size).toBe(seen.length)
  })

  it('finisce dopo il numero di giri scelto', () => {
    let s = start()
    for (let i = 0; i < 8; i++) {
      expect(s.phase).toBe('handoff')
      s = confirmTurn(endTurn(beginTurn(s, config), 'time'), config)
    }
    expect(s.phase).toBe('over')
  })

  it('se le carte finiscono, il turno si chiude e la partita termina', () => {
    let s = beginTurn(start(2), config)
    s = markCard(s, 'correct')
    expect(s.phase).toBe('playing')
    s = markCard(s, 'correct')
    expect(s.phase).toBe('summary')
    expect(s.turn!.endReason).toBe('cards')
    s = confirmTurn(s, config)
    expect(s.phase).toBe('over')
    expect(s.scores[teams[0].id]).toBe(2)
  })

  it('si può terminare in anticipo dalla schermata di passaggio', () => {
    expect(endMatch(start()).phase).toBe('over')
    const playing = beginTurn(start(), config)
    expect(endMatch(playing)).toBe(playing)
  })
})
