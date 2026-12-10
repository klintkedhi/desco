import { describe, expect, it } from 'vitest'
import { itemKey } from '../../shared/memory/keys'
import { CARDS } from './cards'
import { freshCardsLeft, TABOO_CATALOG } from './memory'

describe('carte di Taboo', () => {
  it('il mazzo è abbastanza grande per più serate', () => {
    expect(CARDS.length).toBeGreaterThanOrEqual(1000)
  })

  it('ogni carta ha una parola e 5 parole proibite non vuote e diverse', () => {
    for (const card of CARDS) {
      expect(card.w.trim()).not.toBe('')
      expect(card.f).toHaveLength(5)
      const keys = card.f.map(itemKey)
      expect(keys.every((k) => k !== ''), card.w).toBe(true)
      expect(new Set(keys).size, `parole proibite ripetute in "${card.w}"`).toBe(5)
    }
  })

  it('nessuna parola proibita contiene la parola da indovinare', () => {
    for (const card of CARDS) {
      const target = itemKey(card.w)
      for (const f of card.f) {
        expect(itemKey(f).includes(target), `"${card.w}" ha tra le proibite "${f}"`).toBe(false)
      }
    }
  })

  it('le parole da indovinare non si ripetono', () => {
    const keys = TABOO_CATALOG.map((c) => c.key)
    const dup = keys.filter((k, i) => keys.indexOf(k) !== i)
    expect(dup).toEqual([])
  })

  it('le chiavi per la memoria non sono vuote', () => {
    expect(TABOO_CATALOG.every((c) => c.key.length > 0)).toBe(true)
    expect(TABOO_CATALOG.find((c) => c.label === 'Caffè')?.key).toBe('caffe')
  })

  it('conta le carte nuove rimaste nel mazzo', () => {
    const used = new Set([TABOO_CATALOG[0].key, TABOO_CATALOG[2].key])
    expect(freshCardsLeft([0, 1, 2, 3], used)).toBe(2)
  })
})
