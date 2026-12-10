import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAccount } from '../account/accountContext'
import { supabase } from '../supabase/client'
import { describeError } from '../supabase/errors'
import { localUsedItemsStore, supabaseUsedItemsStore, type UsedItemsMap, type UsedItemsStore } from './stores'

export type MemorySource = { kind: 'local' } | { kind: 'group'; groupName: string }

export interface UsedItems {
  /** true finché la memoria non è caricata. */
  loading: boolean
  /** Contenuti già usciti: chiave → istante (ms) in cui sono usciti. */
  used: ReadonlyMap<string, number>
  source: MemorySource
  /** Ultimo errore di caricamento o salvataggio (la partita continua comunque). */
  error: string | null
  /** Segna un contenuto come uscito (idempotente). */
  add: (key: string) => void
  /** Azzera la memoria di questo gioco (per il gruppo, o sul dispositivo). */
  clear: () => Promise<void>
}

/**
 * Memoria dei contenuti già usciti per un gioco.
 * Con login e un gruppo attivo è condivisa dal gruppo (Supabase, tabella used_items);
 * altrimenti resta su questo dispositivo (localStorage).
 */
export function useUsedItems(gameId: string): UsedItems {
  const account = useAccount()
  const group = account.activeGroup

  const store = useMemo<UsedItemsStore>(
    () => (supabase && group ? supabaseUsedItemsStore(supabase, group.id, gameId) : localUsedItemsStore(gameId)),
    [gameId, group],
  )
  const source = useMemo<MemorySource>(
    () => (group ? { kind: 'group', groupName: group.name } : { kind: 'local' }),
    [group],
  )

  const [loadedStore, setLoadedStore] = useState<UsedItemsStore | null>(null)
  const [used, setUsed] = useState<ReadonlyMap<string, number>>(new Map())
  const [error, setError] = useState<string | null>(null)
  // Copia sincrona, per non scrivere due volte la stessa chiave in rapida successione.
  const usedRef = useRef<UsedItemsMap>(new Map())

  useEffect(() => {
    if (account.loading) return
    let cancelled = false
    store
      .load()
      .then((keys) => {
        if (cancelled) return
        usedRef.current = keys
        setUsed(new Map(keys))
        setError(null)
        setLoadedStore(store)
      })
      .catch((e: unknown) => {
        if (cancelled) return
        usedRef.current = new Map()
        setUsed(new Map())
        setError(`Non riesco a leggere la memoria del gruppo. ${describeError(e)}`)
        setLoadedStore(store)
      })
    return () => {
      cancelled = true
    }
  }, [store, account.loading])

  const add = useCallback(
    (key: string) => {
      if (usedRef.current.has(key)) return
      const at = Date.now()
      usedRef.current.set(key, at)
      setUsed(new Map(usedRef.current))
      store.add(key, at).catch((e: unknown) => {
        setError(`Non riesco a salvare nella memoria del gruppo. ${describeError(e)}`)
      })
    },
    [store],
  )

  const clear = useCallback(async () => {
    await store.clear()
    usedRef.current = new Map()
    setUsed(new Map())
    setError(null)
  }, [store])

  return {
    loading: account.loading || loadedStore !== store,
    used,
    source,
    error,
    add,
    clear,
  }
}
