import { useCallback, useState } from 'react'
import { loadSettings, saveSettings, type SettingsParser } from './settings'

/**
 * Impostazioni di un gioco che sopravvivono al ricaricamento della pagina.
 * Ogni modifica viene salvata subito in localStorage.
 */
export function useGameSettings<T>(gameId: string, fallback: T | (() => T), parse: SettingsParser<T>) {
  const [settings, setSettingsState] = useState<T>(() =>
    loadSettings(gameId, typeof fallback === 'function' ? (fallback as () => T)() : fallback, parse),
  )

  const setSettings = useCallback(
    (update: T | ((previous: T) => T)) => {
      setSettingsState((previous) => {
        const next = typeof update === 'function' ? (update as (p: T) => T)(previous) : update
        saveSettings(gameId, next)
        return next
      })
    },
    [gameId],
  )

  return [settings, setSettings] as const
}
