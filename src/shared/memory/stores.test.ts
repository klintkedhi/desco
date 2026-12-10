import { describe, expect, it } from 'vitest'
import type { KeyValueStorage } from '../storage/settings'
import { localKey, localUsedItemsStore, parseLocalUsedItems } from './stores'

function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

describe('memoria locale', () => {
  it('salva i contenuti usciti per gioco con l’istante della prima uscita', async () => {
    const storage = memoryStorage()
    const taboo = localUsedItemsStore('taboo', storage)
    await taboo.add('pizza', 100)
    await taboo.add('pizza', 999)
    await taboo.add('cane', 200)
    expect([...(await taboo.load())]).toEqual([
      ['pizza', 100],
      ['cane', 200],
    ])
    expect((await localUsedItemsStore('altro', storage).load()).size).toBe(0)
  })

  it('si azzera', async () => {
    const storage = memoryStorage()
    const store = localUsedItemsStore('taboo', storage)
    await store.add('pizza', 1)
    await store.clear()
    expect((await store.load()).size).toBe(0)
  })

  it('legge il formato precedente (solo chiavi) come uscite molto tempo fa', () => {
    expect([...parseLocalUsedItems('["pizza","cane"]')]).toEqual([
      ['pizza', 0],
      ['cane', 0],
    ])
  })

  it('ignora dati corrotti e funziona senza storage', async () => {
    const storage = memoryStorage()
    storage.setItem(localKey('taboo'), '{rotto')
    expect((await localUsedItemsStore('taboo', storage).load()).size).toBe(0)
    const none = localUsedItemsStore('taboo', null)
    await none.add('x', 1)
    expect((await none.load()).size).toBe(0)
  })
})
