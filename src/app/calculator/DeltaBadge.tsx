import type { Lang } from "@/lib/i18n/LangProvider"
import { fmtEur } from "@/lib/i18n/format"

/** Short-lived "+ 3,20 €" badge showing what the last change did to the saving. */
export function DeltaBadge({ lang, delta, id }: { lang: Lang; delta: number | null; id: number }) {
  if (delta == null) return null
  const up = delta >= 0
  return (
    <span
      key={id}
      className={`animate-in fade-in self-center rounded-full px-2.5 py-[3px] text-sm font-bold tabular-nums text-white ${up ? "bg-bk-save" : "bg-bk-cost"}`}
    >
      {`${up ? "+" : "−"} ${fmtEur(lang, delta)}`}
    </span>
  )
}
