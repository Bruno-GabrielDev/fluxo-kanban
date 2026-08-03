import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

const STORAGE_KEY = 'fluxo.theme'

function systemPreference() {
  if (typeof window.matchMedia !== 'function') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

/** Le o tema salvo, cai para a preferencia do sistema e aplica no elemento html. */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage(STORAGE_KEY, systemPreference(), (value) =>
    value === 'light' || value === 'dark',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  return { theme, toggleTheme }
}
