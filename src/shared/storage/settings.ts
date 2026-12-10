/** Salvataggio delle ultime impostazioni di ogni gioco in localStorage. */

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/**
 * Controlla e ricostruisce dati salvati. Restituisce undefined se non sono
 * validi (es. salvati da una versione precedente): si useranno i valori predefiniti.
 */
export type SettingsParser<T> = (raw: unknown) => T | undefined

export function settingsKey(gameId: string): string {
  return `desco:impostazioni:${gameId}`
}

/** localStorage, oppure null se non è disponibile (es. alcune modalità private). */
export function browserStorage(): KeyValueStorage | null {
  try {
    const probe = '__desco__'
    window.localStorage.setItem(probe, probe)
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

export function loadSettings<T>(
  gameId: string,
  fallback: T,
  parse: SettingsParser<T>,
  storage: KeyValueStorage | null = browserStorage(),
): T {
  if (!storage) return fallback
  try {
    const raw = storage.getItem(settingsKey(gameId))
    if (raw === null) return fallback
    return parse(JSON.parse(raw)) ?? fallback
  } catch {
    return fallback
  }
}

export function saveSettings<T>(gameId: string, value: T, storage: KeyValueStorage | null = browserStorage()): void {
  if (!storage) return
  try {
    storage.setItem(settingsKey(gameId), JSON.stringify(value))
  } catch {
    // spazio esaurito o storage non disponibile: non è un errore bloccante
  }
}

export function clearSettings(gameId: string, storage: KeyValueStorage | null = browserStorage()): void {
  try {
    storage?.removeItem(settingsKey(gameId))
  } catch {
    // ignora
  }
}
