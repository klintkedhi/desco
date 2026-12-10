import { describe, expect, it } from 'vitest'
import { createDefaultTeams } from '../../shared/teams/teams'
import { seeded } from './test-utils'
import { beginTurn, confirmTurn, markCard, startMatch, turnPassesLeft, undoLast, type MatchConfig, type MatchState } from './match'
import {
  canPass,
  clampPassLimit,
  describePassRules,
  formatPassesLeft,
  passesAtTurnStart,
  passesLeft,
  updatePassBank,
  type PassRules,
} from './passes'

const pass = { outcome: 'pass' }
const ok = { outcome: 'correct' }

describe('limite dei passi', () => {
  it('accetta da 0 a 10 o illimitati', () => {
    expect(clampPassLimit(3)).toBe(3)
    expect(clampPassLimit(-2)).toBe(0)
    expect(clampPassLimit(25)).toBe(10)
    expect(clampPassLimit('unlimited')).toBe('unlimited')
    expect(clampPassLimit('tanti')).toBe(0)
  })

  it('descrive le regole', () => {
    expect(describePassRules({ limit: 0, scope: 'turn' })).toBe('Nessun passo')
    expect(describePassRules({ limit: 1, scope: 'turn' })).toBe('1 passo per turno')
    expect(describePassRules({ limit: 'unlimited', scope: 'round' })).toBe('Passi illimitati')
    expect(describePassRules({ limit: 3, scope: 'round' })).toMatch(/^3 passi per squadra in ogni giro/)
  })

  it('formatta i passi rimasti', () => {
    expect(formatPassesLeft(Infinity, 'turn')).toBe('illimitati')
    expect(formatPassesLeft(0, 'turn')).toBe('finiti')
    expect(formatPassesLeft(1, 'turn')).toBe('resta 1')
    expect(formatPassesLeft(2, 'round')).toBe('restano 2 nel giro')
  })
})

describe('passi nel turno', () => {
  it('si contano dal registro del turno', () => {
    expect(passesLeft(3, [pass, ok, pass])).toBe(1)
    expect(canPass(2, [pass, pass])).toBe(false)
    expect(canPass(0, [])).toBe(false)
    expect(canPass(Infinity, Array(50).fill(pass))).toBe(true)
  })
})

describe('passi per turno', () => {
  const rules: PassRules = { limit: 2, scope: 'turn' }

  it('ogni turno riparte dal limite, qualunque cosa sia successa prima', () => {
    const bank = updatePassBank(rules, {}, 'a', 1, 2, [pass, pass])
    expect(bank).toEqual({})
    expect(passesAtTurnStart(rules, bank, 'a', 1)).toBe(2)
  })
})

describe('passi per giro', () => {
  const rules: PassRules = { limit: 3, scope: 'round' }

  it('il primo turno della squadra nel giro parte dal limite', () => {
    expect(passesAtTurnStart(rules, {}, 'a', 1)).toBe(3)
  })

  it('i turni successivi dello stesso giro usano ciò che resta del pacchetto', () => {
    const bank = updatePassBank(rules, {}, 'a', 1, 3, [pass, ok, pass])
    expect(passesAtTurnStart(rules, bank, 'a', 1)).toBe(1)
  })

  it('il pacchetto è separato per squadra', () => {
    const bank = updatePassBank(rules, {}, 'a', 1, 3, [pass, pass, pass])
    expect(passesAtTurnStart(rules, bank, 'a', 1)).toBe(0)
    expect(passesAtTurnStart(rules, bank, 'b', 1)).toBe(3)
  })

  it('al giro successivo il pacchetto si ricarica', () => {
    const bank = updatePassBank(rules, {}, 'a', 1, 3, [pass, pass, pass])
    expect(passesAtTurnStart(rules, bank, 'a', 2)).toBe(3)
  })

  it('con passi illimitati non serve il pacchetto', () => {
    const unlimited: PassRules = { limit: 'unlimited', scope: 'round' }
    expect(updatePassBank(unlimited, {}, 'a', 1, Infinity, [pass])).toEqual({})
    expect(passesAtTurnStart(unlimited, {}, 'a', 1)).toBe(Infinity)
  })
})

describe('passi in una partita', () => {
  // 2 squadre da 2: ogni squadra gioca 2 turni per giro (A, B, A, B)
  const teams = createDefaultTeams()

  function playTurn(state: MatchState, config: MatchConfig, outcomes: ('correct' | 'pass')[]): MatchState {
    let s = beginTurn(state, config)
    for (const o of outcomes) s = markCard(s, o)
    return s
  }

  it('per giro: il pacchetto è condiviso tra i turni della squadra nello stesso giro', () => {
    const config: MatchConfig = { teams, rounds: 2, passRules: { limit: 3, scope: 'round' } }
    let s = startMatch(config, 100, seeded(1))

    s = playTurn(s, config, ['pass', 'pass'])                  // giro 1, A: usa 2 passi
    expect(turnPassesLeft(s.turn!)).toBe(1)
    s = confirmTurn({ ...s, phase: 'summary' }, config)
    s = confirmTurn({ ...playTurn(s, config, []), phase: 'summary' }, config) // giro 1, B

    s = beginTurn(s, config)                                     // giro 1, A di nuovo
    expect(s.turn!.passesAvailable).toBe(1)
    s = markCard(s, 'pass')
    expect(markCard(s, 'pass')).toBe(s)                          // passi finiti: rifiutato
    s = confirmTurn({ ...s, phase: 'summary' }, config)
    s = confirmTurn({ ...playTurn(s, config, []), phase: 'summary' }, config) // giro 1, B

    s = beginTurn(s, config)                                     // giro 2, A: pacchetto nuovo
    expect(s.turn!.passesAvailable).toBe(3)
  })

  it('per turno: ogni turno ha tutti i passi', () => {
    const config: MatchConfig = { teams, rounds: 1, passRules: { limit: 1, scope: 'turn' } }
    let s = playTurn(startMatch(config, 100, seeded(1)), config, ['pass'])
    expect(markCard(s, 'pass')).toBe(s)
    s = confirmTurn({ ...s, phase: 'summary' }, config)
    s = confirmTurn({ ...playTurn(s, config, []), phase: 'summary' }, config)
    s = beginTurn(s, config)
    expect(s.turn!.passesAvailable).toBe(1)
  })

  it('"Annulla ultima" restituisce il passo', () => {
    const config: MatchConfig = { teams, rounds: 1, passRules: { limit: 1, scope: 'turn' } }
    let s = playTurn(startMatch(config, 100, seeded(1)), config, ['pass'])
    expect(turnPassesLeft(s.turn!)).toBe(0)
    s = undoLast(s)
    expect(turnPassesLeft(s.turn!)).toBe(1)
  })

  it('nessun passo: il passo è sempre rifiutato', () => {
    const config: MatchConfig = { teams, rounds: 1, passRules: { limit: 0, scope: 'turn' } }
    const s = beginTurn(startMatch(config, 100, seeded(1)), config)
    expect(markCard(s, 'pass')).toBe(s)
  })
})
