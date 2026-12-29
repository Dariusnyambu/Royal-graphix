import { useEffect } from 'react'

// Light mode only
export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.classList.remove('dark')
    document.documentElement.classList.add('light')
    localStorage.removeItem('rg-theme')
  }, [])
  return children
}
