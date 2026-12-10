import type { SupabaseClient } from '@supabase/supabase-js'
import { browserStorage, type KeyValueStorage } from '../storage/settings'

/** Contenuti già usciti: chiave → istante (ms) in cui sono usciti. */
export type UsedItemsMap = Map<string, number>

/** Dove si salva la memoria dei contenuti usciti di un gioco. */
export interface UsedItemsStore {
  load(): Promise<UsedItemsMap>
  add(key: string, at: number): Promise<void>
  clear(): Promise<void>
}

export function localKey(gameId: string): string {
  return `desco:usati:${gameId}`
}

/**
 * Legge la memoria locale. Formato attuale: { chiave: istante }.
 * Il formato precedente (solo elenco di chiavi) vale come "uscite molto tempo fa".
 */
export function parseLocalUsedItems(raw: string | null | undefined): UsedItemsMap {
  const result: UsedItemsMap = new Map()
  if (!raw) return result
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      for (const k of parsed) if (typeof k === 'string') result.set(k, 0)
    } else if (typeof parsed === 'object' && parsed !== null) {
      for (const [k, v] of Object.entries(parsed)) result.set(k, typeof v === 'number' ? v : 0)
    }
  } catch {
    // dati corrotti: si riparte da zero
  }
  return result
}

/** Memoria sul solo dispositivo (senza login o senza gruppo). */
export function localUsedItemsStore(
  gameId: string,
  storage: KeyValueStorage | null = browserStorage(),
): UsedItemsStore {
  const read = (): UsedItemsMap => {
    try {
      return parseLocalUsedItems(storage?.getItem(localKey(gameId)))
    } catch {
      return new Map()
    }
  }
  const write = (items: UsedItemsMap) => {
    try {
      storage?.setItem(localKey(gameId), JSON.stringify(Object.fromEntries(items)))
    } catch {
      // spazio esaurito o storage non disponibile
    }
  }

  return {
    async load() {
      return read()
    },
    async add(key, at) {
      const items = read()
      if (items.has(key)) return
      items.set(key, at)
      write(items)
    },
    async clear() {
      try {
        storage?.removeItem(localKey(gameId))
      } catch {
        // ignora
      }
    },
  }
}

const PAGE_SIZE = 1000

/** Memoria condivisa da un gruppo, nella tabella used_items. */
export function supabaseUsedItemsStore(client: SupabaseClient, groupId: string, gameId: string): UsedItemsStore {
  return {
    async load() {
      const items: UsedItemsMap = new Map()
      for (let from = 0; ; from += PAGE_SIZE) {
        const { data, error } = await client
          .from('used_items')
          .select('item_key, created_at')
          .eq('group_id', groupId)
          .eq('game_id', gameId)
          .order('id')
          .range(from, from + PAGE_SIZE - 1)
        if (error) throw error
        for (const row of (data ?? []) as { item_key: string; created_at: string }[]) {
          items.set(row.item_key, Date.parse(row.created_at) || 0)
        }
        if (!data || data.length < PAGE_SIZE) return items
      }
    },
    async add(key) {
      // L'istante lo mette il database (created_at), uguale per tutti i membri.
      const { error } = await client
        .from('used_items')
        .upsert(
          { group_id: groupId, game_id: gameId, item_key: key },
          { onConflict: 'group_id,game_id,item_key', ignoreDuplicates: true },
        )
      if (error) throw error
    },
    async clear() {
      const { error } = await client.from('used_items').delete().eq('group_id', groupId).eq('game_id', gameId)
      if (error) throw error
    },
  }
}
