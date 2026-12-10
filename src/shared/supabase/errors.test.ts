import { describe, expect, it } from 'vitest'
import { describeError } from './errors'

describe('describeError', () => {
  it('traduce gli errori più comuni', () => {
    expect(describeError({ message: 'Codice invito non valido' })).toBe('Codice invito non valido.')
    expect(describeError(new TypeError('Failed to fetch'))).toMatch(/Connessione assente/)
    expect(describeError({ message: 'Email rate limit exceeded', status: 429 })).toMatch(/Troppe richieste/)
    expect(describeError({ message: 'Email link is invalid or has expired' })).toMatch(/scaduto/)
  })

  it('mostra il messaggio originale per gli altri errori', () => {
    expect(describeError({ message: 'boh' })).toBe('Qualcosa è andato storto (boh).')
  })
})
