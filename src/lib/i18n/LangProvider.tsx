"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"

export type Lang = "de" | "en"

const STORAGE_KEY = "bk-lang"

type LangContextValue = { lang: Lang; setLang: (lang: Lang) => void }

const LangContext = createContext<LangContextValue>({ lang: "de", setLang: () => {} })

function readStoredLang(): Lang | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY)
    return v === "de" || v === "en" ? v : null
  } catch {
    return null
  }
}

/**
 * Holds the site language. German is the default and what the static export renders;
 * a stored choice is applied after hydration and kept in sync across tabs.
 */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("de")

  useEffect(() => {
    const stored = readStoredLang()
    if (stored) setLangState(stored)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === "de" || e.newValue === "en")) setLangState(e.newValue)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode or blocked storage: the choice still applies to this page view.
    }
  }, [])

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

/** Picks the copy for the current language from a { de, en } pair. */
export function useCopy<T>(copy: Record<Lang, T>): T {
  return copy[useLang().lang]
}
