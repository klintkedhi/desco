import type { CSSProperties } from 'react'

/** Preferenza di tema: "system" segue l'impostazione del dispositivo. */
export type ThemePreference = 'system' | 'light' | 'dark'

export const THEME_STORAGE_KEY = 'desco:tema'

const ORDER: ThemePreference[] = ['system', 'light', 'dark']

/** Tema successivo quando si preme il pulsante del tema. */
export function nextTheme(current: ThemePreference): ThemePreference {
  return ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]
}

/** Interpreta un valore salvato; tutto ciò che non è valido vale "system". */
export function parseTheme(value: string | null | undefined): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system'
}

export const THEME_LABELS: Record<ThemePreference, string> = {
  system: 'Tema automatico',
  light: 'Tema chiaro',
  dark: 'Tema scuro',
}

/** Stile che imposta il colore d'accento (es. quello di un gioco) per un sottoalbero. */
export function accentStyle(color: string): CSSProperties {
  return { '--accent': color } as CSSProperties
}
