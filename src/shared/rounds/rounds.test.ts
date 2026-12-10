import { describe, expect, it } from 'vitest'
import {
  getTurn,
  isMatchOver,
  resolveTurn,
  totalTurns,
  turnsPerRound,
  turnsPerTeamPerRound,
  type Turn,
} from './rounds'

/** Turni del giro `round` (da 1) come coppie "squadra:componente". */
function roundSequence(sizes: number[], round: number): string[] {
  const perRound = turnsPerRound(sizes)
  return Array.from({ length: perRound }, (_, i) => {
    const t = getTurn(sizes, (round - 1) * perRound + i)
    return `${t.teamIndex}:${t.playerIndex}`
  })
}

function turnsOfRound(sizes: number[], round: number): Turn[] {
  const perRound = turnsPerRound(sizes)
  return Array.from({ length: perRound }, (_, i) => getTurn(sizes, (round - 1) * perRound + i))
}

describe('dimensione dei giri', () => {
  it('ogni squadra gioca tanti turni quanti i componenti della squadra più grande', () => {
    expect(turnsPerTeamPerRound([2, 3])).toBe(3)
    expect(turnsPerRound([2, 3])).toBe(6)
    expect(turnsPerRound([4, 4, 4])).toBe(12)
    expect(totalTurns([2, 3], 3)).toBe(18)
  })

  it('rifiuta configurazioni non valide', () => {
    expect(() => turnsPerRound([])).toThrow()
    expect(() => turnsPerRound([2, 0])).toThrow()
    expect(() => turnsPerRound([2, 1.5])).toThrow()
    expect(() => getTurn([2, 2], -1)).toThrow()
  })
})

describe('rotazione con squadre uguali', () => {
  const sizes = [3, 3]

  it('le squadre si alternano e i componenti ruotano', () => {
    expect(roundSequence(sizes, 1)).toEqual(['0:0', '1:0', '0:1', '1:1', '0:2', '1:2'])
  })

  it('ogni giro ripete lo stesso ordine', () => {
    expect(roundSequence(sizes, 2)).toEqual(roundSequence(sizes, 1))
    expect(roundSequence(sizes, 5)).toEqual(roundSequence(sizes, 1))
  })

  it('ognuno gioca esattamente una volta per giro', () => {
    for (const round of [1, 2, 3]) {
      const seq = roundSequence(sizes, round)
      expect(new Set(seq).size).toBe(6)
    }
  })
})

describe('rotazione con squadre di dimensioni diverse', () => {
  const sizes = [2, 3]

  it('la squadra più piccola ricomincia la rotazione dentro il giro', () => {
    expect(roundSequence(sizes, 1)).toEqual(['0:0', '1:0', '0:1', '1:1', '0:0', '1:2'])
  })

  it('la rotazione prosegue nel giro successivo invece di ripartire', () => {
    expect(roundSequence(sizes, 2)).toEqual(['0:1', '1:0', '0:0', '1:1', '0:1', '1:2'])
  })

  it('tutte le squadre giocano lo stesso numero di turni per giro', () => {
    const turns = turnsOfRound(sizes, 1)
    expect(turns.filter((t) => t.teamIndex === 0)).toHaveLength(3)
    expect(turns.filter((t) => t.teamIndex === 1)).toHaveLength(3)
  })

  it('in ogni giro ogni componente gioca almeno una volta', () => {
    for (const round of [1, 2, 3, 4]) {
      const played = new Set(roundSequence(sizes, round))
      sizes.forEach((size, team) => {
        for (let p = 0; p < size; p++) expect(played).toContain(`${team}:${p}`)
      })
    }
  })

  it('nella squadra più grande ognuno gioca esattamente una volta per giro', () => {
    const sizes3 = [2, 5, 3]
    for (const round of [1, 2, 3]) {
      const big = turnsOfRound(sizes3, round)
        .filter((t) => t.teamIndex === 1)
        .map((t) => t.playerIndex)
      expect([...big].sort()).toEqual([0, 1, 2, 3, 4])
    }
  })

  it('nel lungo periodo i turni sono distribuiti in modo equo', () => {
    const counts = [0, 0]
    // 2 giri: la squadra da 2 gioca 6 turni, 3 a testa
    for (const t of [...turnsOfRound(sizes, 1), ...turnsOfRound(sizes, 2)]) {
      if (t.teamIndex === 0) counts[t.playerIndex]++
    }
    expect(counts).toEqual([3, 3])
  })
})

describe('giri e fine partita', () => {
  const sizes = [2, 3, 2]

  it('numera giri e posizioni nel giro', () => {
    expect(getTurn(sizes, 0)).toMatchObject({ round: 1, turnInRound: 0, isLastOfRound: false })
    expect(getTurn(sizes, 8)).toMatchObject({ round: 1, turnInRound: 8, isLastOfRound: true })
    expect(getTurn(sizes, 9)).toMatchObject({ round: 2, turnInRound: 0, teamIndex: 0 })
  })

  it('la partita finisce dopo il numero di giri scelto', () => {
    expect(isMatchOver(sizes, 17, 2)).toBe(false)
    expect(isMatchOver(sizes, 18, 2)).toBe(true)
  })

  it('risolve squadra e componente di turno', () => {
    const teams = [
      { name: 'A', players: ['Anna', 'Bruno'] },
      { name: 'B', players: ['Carla', 'Dario', 'Elsa'] },
    ]
    expect(resolveTurn(teams, 0)).toMatchObject({ team: teams[0], player: 'Anna' })
    expect(resolveTurn(teams, 3)).toMatchObject({ team: teams[1], player: 'Dario' })
    expect(resolveTurn(teams, 4)).toMatchObject({ team: teams[0], player: 'Anna' })
  })
})
