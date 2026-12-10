import { describe, expect, it } from 'vitest'
import { countFresh, itemKey, usedInCatalog } from './keys'

describe('chiavi dei contenuti', () => {
  it('ignora maiuscole, accenti e punteggiatura', () => {
    expect(itemKey('Caffè')).toBe('caffe')
    expect(itemKey('Torre di Pisa')).toBe('torre-di-pisa')
    expect(itemKey('  T-Rex! ')).toBe('t-rex')
    expect(itemKey('Tiramisù')).toBe(itemKey('TIRAMISU'))
  })

  it('conta i contenuti rimasti e quelli usciti del catalogo', () => {
    const catalog = [
      { key: 'b', label: 'Bruno' },
      { key: 'a', label: 'Anna' },
      { key: 'c', label: 'Carla' },
    ]
    const used = new Set(['c', 'a', 'non-piu-nel-catalogo'])
    expect(countFresh(catalog, used)).toBe(1)
    expect(usedInCatalog(catalog, used).map((i) => i.label)).toEqual(['Anna', 'Carla'])
  })
})
