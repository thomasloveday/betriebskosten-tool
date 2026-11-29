"use client"

import type { Lang } from "@/lib/i18n/LangProvider"
import { fmtEur } from "@/lib/i18n/format"
import { Lever, LeverBreakdown as Breakdown, Routine } from "@/lib/calculator/showerPlan"
import { WATER_FIXED } from "@/lib/statement/statement"
import type { CalcCopy } from "./copy"
import { DeltaBadge } from "./DeltaBadge"

const EASE = "cubic-bezier(.2,.8,.2,1)"

type Props = {
  t: CalcCopy
  lang: Lang
  today: Routine
  next: Routine
  breakdown: Breakdown
  display: number
  delta: number | null
  deltaId: number
}

/**
 * Waterfall of the changes: each bar starts where the previous one ended, so the last
 * bar ends at the total. Bars glide to their new size when the routine changes.
 */
export function LeverBreakdown({ t, lang, today, next, breakdown, display, delta, deltaId }: Props) {
  const { steps, total, sumAlone, min, max } = breakdown
  const span = max - min || 1
  const pos = (v: number) => ((v - min) / span) * 100
  const more = total < -0.005
  const shownMore = display < -0.005
  const resultColour = shownMore ? "#A3361B" : "#1D6B45"
  const describe = (k: Lever, r: Routine) =>
    k === "lowFlow" ? (r.lowFlow ? "6 L/min" : "12 L/min") : k === "minutes" ? `${r.minutes} ${t.minUnit}` : k === "perWeek" ? `${r.perWeek} ×` : t.temps[r.temp]
  const changedCount = steps.filter((s) => s.changed).length
  const sub = more ? t.leversSubMore(fmtEur(lang, total)) : changedCount > 1 ? t.leversSub(fmtEur(lang, sumAlone), fmtEur(lang, total)) : t.leversSubOne

  const bar = (from: number, to: number, colour: string) => (
    <div className="relative order-3 h-7 basis-full sm:order-2 sm:flex-[999_1_300px] sm:basis-auto" aria-hidden="true">
      <div className="absolute inset-y-0 w-px bg-[#9AA0A8]" style={{ left: `${pos(0)}%` }} />
      <div
        className="absolute top-1 h-5 rounded"
        style={{
          left: `${Math.min(pos(from), pos(to))}%`,
          width: `${Math.abs(pos(to) - pos(from))}%`,
          background: colour,
          transition: `left 450ms ${EASE}, width 450ms ${EASE}, background-color 300ms ease`,
        }}
      />
    </div>
  )

  return (
    <section aria-labelledby="levers-h" className="flex flex-col gap-[18px] rounded-[20px] border border-bk-line bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 id="levers-h" className="m-0 font-display text-[22px] font-semibold">
          {t.leversH}
        </h2>
        <p className="m-0 text-[15px] leading-normal text-bk-sub">{sub}</p>
      </div>
      {/* Screen readers get the final figure once; the counting number is for the eye. */}
      <p aria-live="polite" className="sr-only">{`${more ? t.liveMore : t.liveSave} ${fmtEur(lang, total)} ${t.perYear}`}</p>
      <div aria-hidden="true" className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5 rounded-[14px] bg-bk-paper px-[18px] py-4">
        <span className="text-[15px] text-bk-body">{shownMore ? t.liveMore : t.liveSave}</span>
        <span className="font-display text-[34px] font-semibold leading-[1.1] tabular-nums" style={{ color: resultColour }}>
          {fmtEur(lang, display)}
        </span>
        <span className="text-[15px] text-bk-sub">{t.perYear}</span>
        <DeltaBadge lang={lang} delta={delta} id={deltaId} asCost={more} />
      </div>
      <div className="flex flex-col gap-3">
        {steps.map((s) => {
          const d = s.to - s.from
          const value = s.changed ? `${d >= 0 ? "−" : "+"} ${fmtEur(lang, d)}` : "0"
          const name = t.leverNames[s.lever]
          return (
            <div key={s.lever} role="group" aria-label={`${name}: ${value}`} className="flex flex-wrap items-center gap-x-5 gap-y-1.5" style={{ opacity: s.changed ? 1 : 0.55, transition: "opacity 200ms ease" }}>
              <div className="flex min-w-0 flex-1 flex-col gap-px sm:flex-[1_1_200px]">
                <span className="text-[15px] font-semibold">{name}</span>
                <span className="text-[13px] text-bk-muted">{s.changed ? `${describe(s.lever, today)} → ${describe(s.lever, next)}` : t.unchanged}</span>
              </div>
              {bar(s.from, s.to, d < -0.005 ? "#A3361B" : "#1D6B45")}
              <div className="order-2 flex flex-none flex-col items-end tabular-nums sm:order-3 sm:flex-[0_0_130px]">
                <span className={`text-base font-semibold ${s.changed ? "text-bk-ink" : "text-bk-muted"}`}>{value}</span>
                <span className="text-[13px] text-bk-muted">{s.changed ? `${t.alone} ${fmtEur(lang, s.alone)}` : ""}</span>
              </div>
            </div>
          )
        })}
        <div role="group" aria-label={`${t.total}: ${fmtEur(lang, total)}`} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-bk-rule pt-3">
          <div className="flex min-w-0 flex-1 flex-col sm:flex-[1_1_200px]">
            <span className="text-[15px] font-bold">{t.total}</span>
          </div>
          {bar(0, total, "#17191E")}
          <div className="order-2 flex flex-none flex-col items-end tabular-nums sm:order-3 sm:flex-[0_0_130px]">
            <span className="text-base font-bold" style={{ color: resultColour }}>
              {`${total >= 0 ? "−" : "+"} ${fmtEur(lang, display)}`}
            </span>
          </div>
        </div>
      </div>
      <p className="m-0 border-t border-bk-rule pt-3 text-sm leading-normal text-bk-sub">{t.fixedNote(fmtEur(lang, WATER_FIXED))}</p>
    </section>
  )
}
