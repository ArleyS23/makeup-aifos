import { useCallback, useEffect, useState } from 'react'

const getInitialTheme = () => {
  const savedTheme = window.localStorage.getItem('aifos_theme')
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme === 'dark'
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

export default function useDarkMode() {
  const [darkMode, setDarkMode] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light'
    window.localStorage.setItem('aifos_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const toggleDarkMode = useCallback(() => setDarkMode((current) => !current), [])

  return { darkMode, toggleDarkMode }
}
