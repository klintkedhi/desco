import { describe, expect, it } from 'vitest'
import { gamePath, games, getGame } from './registry'

describe('registro dei giochi', () => {
  it('contiene almeno un gioco', () => {
    expect(games.length).toBeGreaterThan(0)
  })

  it('trova un gioco per id', () => {
    const first = games[0]
    expect(getGame(first.id)).toBe(first)
  })

  it('restituisce undefined per id sconosciuti o mancanti', () => {
    expect(getGame('non-esiste')).toBeUndefined()
    expect(getGame(undefined)).toBeUndefined()
  })

  it('costruisce il percorso della pagina di un gioco', () => {
    expect(gamePath('demo')).toBe('/giochi/demo')
  })
})
