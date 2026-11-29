import type { Lang } from "./LangProvider"

const locale = (lang: Lang) => (lang === "en" ? "en-GB" : "de-DE")

/** Absolute value with fixed decimals in the language's number format. */
export function fmtNum(lang: Lang, value: number, decimals = 2): string {
  return Math.abs(value).toLocaleString(locale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** Absolute euro amount: "1.453,83 €" in German, "€1,453.83" in English. */
export function fmtEur(lang: Lang, value: number, decimals = 2): string {
  const n = fmtNum(lang, value, decimals)
  return lang === "en" ? `€${n}` : `${n} €`
}

/** Percentage: "20 %" in German, "20%" in English. */
export function fmtPct(lang: Lang, share: number): string {
  const n = Math.round(share * 100)
  return lang === "en" ? `${n}%` : `${n} %`
}
