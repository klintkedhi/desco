import { describe, expect, it } from 'vitest'
import { validateGames } from './validate'

const valid = { id: 'taboo', name: 'Taboo', minPlayers: 4, maxPlayers: 20, teamBased: true }

describe('validateGames', () => {
  it('accetta un elenco valido', () => {
    expect(validateGames([valid, { ...valid, id: 'altro-gioco', teamBased: false }])).toEqual([])
  })

  it('segnala id duplicati', () => {
    expect(validateGames([valid, valid])).toEqual(['"taboo": id duplicato'])
  })

  it('segnala id non adatti a un URL', () => {
    expect(validateGames([{ ...valid, id: 'Gioco Bello' }])).toHaveLength(1)
    expect(validateGames([{ ...valid, id: '-taboo' }])).toHaveLength(1)
  })

  it('segnala nome vuoto', () => {
    expect(validateGames([{ ...valid, name: '  ' }])).toEqual(['"taboo": il nome è vuoto'])
  })

  it('segnala limiti di giocatori incoerenti', () => {
    expect(validateGames([{ ...valid, teamBased: false, minPlayers: 0 }])).toHaveLength(1)
    expect(validateGames([{ ...valid, minPlayers: 6, maxPlayers: 5 }])).toHaveLength(1)
    expect(validateGames([{ ...valid, maxPlayers: 4.5 }])).toHaveLength(1)
  })

  it('richiede almeno 4 giocatori per i giochi a squadre', () => {
    expect(validateGames([{ ...valid, minPlayers: 2 }])).toEqual([
      '"taboo": un gioco a squadre richiede almeno 4 giocatori',
    ])
  })
})
