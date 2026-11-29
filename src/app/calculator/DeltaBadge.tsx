import type { Lang } from "@/lib/i18n/LangProvider"
import { fmtEur } from "@/lib/i18n/format"

/**
 * Short-lived badge for what the last change did. `delta` is the change in the saving.
 * When the headline shows extra cost (`asCost`), the sign follows that cost instead, so a
 * cost that grows reads "+". Green means better, red means worse, either way.
 */
export function DeltaBadge({ lang, delta, id, asCost }: { lang: Lang; delta: number | null; id: number; asCost: boolean }) {
  if (delta == null) return null
  const better = delta >= 0
  const plus = asCost ? !better : better
  return (
    <span
      key={id}
      aria-hidden="true"
      className={`animate-in fade-in self-center rounded-full px-2.5 py-[3px] text-sm font-bold tabular-nums text-white ${better ? "bg-bk-save" : "bg-bk-cost"}`}
    >
      {`${plus ? "+" : "−"} ${fmtEur(lang, delta)}`}
    </span>
  )
}
