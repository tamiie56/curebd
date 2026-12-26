import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const flip = () => {
    document.documentElement.classList.toggle('dark', !dark)
    try {
      localStorage.setItem('curebd-theme', dark ? 'light' : 'dark')
    } catch {
      /* storage blocked */
    }
    setDark(!dark)
  }
  return (
    <button
      onClick={flip}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="shrink-0 rounded-full border bg-white p-2"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
