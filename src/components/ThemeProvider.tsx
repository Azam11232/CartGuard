import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

const STORAGE_KEY = 'cartguard:theme'
const LIGHT_DEFAULT_MIGRATION_KEY = 'cartguard:theme:light-default-v1'
const ThemeContext = createContext<ThemeContextValue | null>(null)

function readTheme(): Theme {
  try {
    let saved = window.localStorage.getItem(STORAGE_KEY)
    if (window.localStorage.getItem(LIGHT_DEFAULT_MIGRATION_KEY) !== '1') {
      if (saved === 'dark') {
        saved = 'light'
        window.localStorage.setItem(STORAGE_KEY, saved)
      }
      window.localStorage.setItem(LIGHT_DEFAULT_MIGRATION_KEY, '1')
    }
    return saved === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    const root = document.documentElement
    let transitionTimer: number | undefined
    if (root.dataset.theme !== theme) {
      root.classList.add('theme-transitioning')
      transitionTimer = window.setTimeout(() => root.classList.remove('theme-transitioning'), 220)
    }
    root.dataset.theme = theme
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b1220' : '#edf2f8')
    return () => {
      if (transitionTimer !== undefined) window.clearTimeout(transitionTimer)
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Keep the in-memory preference for this session.
    }
    setTheme(next)
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used within ThemeProvider')
  return value
}
