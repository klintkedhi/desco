import { useEffect, useState } from 'react'
import { nextTheme, parseTheme, THEME_LABELS, THEME_STORAGE_KEY, type ThemePreference } from './theme'

const ICONS: Record<ThemePreference, string> = {
  system: '◐',
  light: '☀',
  dark: '☾',
}

function readStoredTheme(): ThemePreference {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    return 'system'
  }
}

/** Pulsante che alterna tema automatico, chiaro e scuro, e ricorda la scelta. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemePreference>(readStoredTheme)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme
    try {
      if (theme === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
      else localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // localStorage non disponibile (es. navigazione privata): il tema vale solo per questa sessione.
    }
  }, [theme])

  const label = `${THEME_LABELS[theme]}. Tocca per cambiare.`

  return (
    <button
      type="button"
      className="btn btn--ghost btn--icon"
      onClick={() => setTheme(nextTheme)}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{ICONS[theme]}</span>
    </button>
  )
}
