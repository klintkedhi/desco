import { describe, expect, it } from 'vitest'
import { accentStyle, nextTheme, parseTheme } from './theme'

describe('tema', () => {
  it('cicla automatico → chiaro → scuro → automatico', () => {
    expect(nextTheme('system')).toBe('light')
    expect(nextTheme('light')).toBe('dark')
    expect(nextTheme('dark')).toBe('system')
  })

  it('interpreta i valori salvati', () => {
    expect(parseTheme('dark')).toBe('dark')
    expect(parseTheme('light')).toBe('light')
    expect(parseTheme(null)).toBe('system')
    expect(parseTheme('viola')).toBe('system')
  })

  it("crea lo stile per il colore d'accento", () => {
    expect(accentStyle('#123456')).toEqual({ '--accent': '#123456' })
  })
})
