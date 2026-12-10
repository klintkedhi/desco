import { describe, expect, it } from 'vitest'
import { clearSettings, loadSettings, saveSettings, settingsKey, type KeyValueStorage } from './settings'

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

interface Settings {
  rounds: number
}

const parse = (raw: unknown): Settings | undefined =>
  typeof raw === 'object' && raw !== null && typeof (raw as Settings).rounds === 'number'
    ? { rounds: (raw as Settings).rounds }
    : undefined

describe('impostazioni salvate', () => {
  it('salva e rilegge per gioco', () => {
    const storage = memoryStorage()
    saveSettings('taboo', { rounds: 4 }, storage)
    expect(storage.data.has(settingsKey('taboo'))).toBe(true)
    expect(loadSettings('taboo', { rounds: 1 }, parse, storage)).toEqual({ rounds: 4 })
    expect(loadSettings('altro', { rounds: 1 }, parse, storage)).toEqual({ rounds: 1 })
  })

  it('usa i valori predefiniti con dati assenti, corrotti o non validi', () => {
    const storage = memoryStorage()
    expect(loadSettings('g', { rounds: 2 }, parse, storage)).toEqual({ rounds: 2 })
    storage.setItem(settingsKey('g'), '{non json')
    expect(loadSettings('g', { rounds: 2 }, parse, storage)).toEqual({ rounds: 2 })
    storage.setItem(settingsKey('g'), '{"rounds":"tre"}')
    expect(loadSettings('g', { rounds: 2 }, parse, storage)).toEqual({ rounds: 2 })
  })

  it('funziona anche senza storage', () => {
    expect(loadSettings('g', { rounds: 2 }, parse, null)).toEqual({ rounds: 2 })
    expect(() => saveSettings('g', { rounds: 3 }, null)).not.toThrow()
  })

  it('cancella le impostazioni', () => {
    const storage = memoryStorage()
    saveSettings('g', { rounds: 3 }, storage)
    clearSettings('g', storage)
    expect(storage.data.size).toBe(0)
  })
})
