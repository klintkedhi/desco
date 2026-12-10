import { describe, expect, it } from 'vitest'
import {
  addPlayer,
  addTeam,
  createDefaultTeams,
  MAX_TEAM_SIZE,
  MAX_TEAMS,
  normalizeTeams,
  parseTeams,
  removePlayer,
  removeTeam,
  renamePlayer,
  validateTeams,
  type Team,
} from './teams'

function named(teams: Team[]): Team[] {
  let n = 0
  return teams.map((t) => ({ ...t, players: t.players.map((p) => ({ ...p, name: `P${++n}` })) }))
}

describe('squadre', () => {
  it('parte con 2 squadre da 2 componenti', () => {
    const teams = createDefaultTeams()
    expect(teams).toHaveLength(2)
    expect(teams.every((t) => t.players.length === 2)).toBe(true)
  })

  it('rispetta i limiti di squadre e componenti', () => {
    let teams = createDefaultTeams()
    expect(removeTeam(teams, teams[0].id)).toBe(teams)
    expect(removePlayer(teams, teams[0].id, teams[0].players[0].id)).toEqual(teams)

    for (let i = 0; i < 20; i++) teams = addTeam(teams)
    expect(teams).toHaveLength(MAX_TEAMS)

    for (let i = 0; i < 20; i++) teams = addPlayer(teams, teams[0].id)
    expect(teams[0].players).toHaveLength(MAX_TEAM_SIZE)
  })

  it('rinomina un componente senza toccare gli altri', () => {
    const teams = createDefaultTeams()
    const next = renamePlayer(teams, teams[1].id, teams[1].players[0].id, 'Anna')
    expect(next[1].players[0].name).toBe('Anna')
    expect(next[0]).toBe(teams[0])
  })

  it('valida nomi mancanti e duplicati', () => {
    expect(validateTeams(createDefaultTeams())).toEqual(['Ogni componente deve avere un nome.'])

    const ok = named(createDefaultTeams())
    expect(validateTeams(ok)).toEqual([])

    const dupPlayer = renamePlayer(ok, ok[1].id, ok[1].players[0].id, ' p1 ')
    expect(validateTeams(dupPlayer)).toEqual(['Il nome "p1" è usato due volte.'])

    const dupTeam = ok.map((t) => ({ ...t, name: 'Rossi' }))
    expect(validateTeams(dupTeam)).toEqual(['Ci sono due squadre chiamate "Rossi".'])
  })

  it('normalizza gli spazi nei nomi', () => {
    const teams = createDefaultTeams()
    teams[0] = { ...teams[0], name: '  I   Lupi ' }
    const next = normalizeTeams(renamePlayer(teams, teams[1].id, teams[1].players[0].id, ' Anna  Maria '))
    expect(next[0].name).toBe('I Lupi')
    expect(next[1].players[0].name).toBe('Anna Maria')
  })

  it('ricostruisce squadre salvate e scarta dati non validi', () => {
    const teams = named(createDefaultTeams())
    expect(parseTeams(JSON.parse(JSON.stringify(teams)))).toEqual(teams)
    expect(parseTeams('ciao')).toBeUndefined()
    expect(parseTeams([{ id: 1 }])).toBeUndefined()
  })
})
