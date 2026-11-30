"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"

const STORAGE_KEY = "accountax-dashboard-theme"
const THEME_EVENT = "accountax-dashboard-theme-change"

type ThemeContextValue = {
  dark: boolean
  toggle: () => void
}

const ThemeContext = React.createContext<ThemeContextValue>({
  dark: false,
  toggle: () => {},
})

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(THEME_EVENT, callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(THEME_EVENT, callback)
  }
}

const getSnapshot = () => localStorage.getItem(STORAGE_KEY) === "dark"
const getServerSnapshot = () => false

export function DashboardTheme({ children }: { children: React.ReactNode }) {
  const dark = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  // Keep <html> in sync so portaled UI (dropdowns, tooltips, sheets) also
  // picks up the dark theme. Removed on unmount so other pages stay light.
  React.useEffect(() => {
    const root = document.documentElement
    const sync = () =>
      root.classList.toggle("dark", localStorage.getItem(STORAGE_KEY) === "dark")
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener(THEME_EVENT, sync)
    return () => {
      root.classList.remove("dark")
      window.removeEventListener("storage", sync)
      window.removeEventListener(THEME_EVENT, sync)
    }
  }, [])

  const toggle = React.useCallback(() => {
    localStorage.setItem(STORAGE_KEY, dark ? "light" : "dark")
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [dark])

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useDashboardTheme() {
  return React.useContext(ThemeContext)
}

export function ThemeToggle({ className }: { className?: string }) {
  const { dark, toggle } = React.useContext(ThemeContext)

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={
        className ??
        "inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      }
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}
