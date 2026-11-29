"use client"

import { useState } from "react"
import type { Lang } from "@/lib/i18n/LangProvider"
import { fmtEur } from "@/lib/i18n/format"
import type { YearCurve } from "@/lib/calculator/showerPlan"
import type { CalcCopy } from "./copy"

const W = 600
const H = 240

/**
 * Running water cost through the year: today dashed, the new routine solid, and a band for
 * the likely range of the new routine. Hover or tap a month for its figures.
 */
export function YearChart({ t, lang, curve, saving }: { t: CalcCopy; lang: Lang; curve: YearCurve; saving: number }) {
  const [hover, setHover] = useState(-1)
  const { today, next, bandLow, bandHigh, savingLow, savingHigh } = curve
  const yMax = Math.ceil((Math.max(...today, ...next, ...bandLow, ...bandHigh) * 1.08) / 100) * 100
  const X = (i: number) => ((i + 1) / 12) * W
  const Y = (v: number) => H - (v / yMax) * H
  const line = (arr: number[]) => `M0,${H} ` + arr.map((v, i) => `L${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")
  const band =
    `M0,${H} ` +
    bandLow.map((v, i) => `L${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ") +
    " " +
    bandHigh
      .map((v, i) => [X(i), Y(v)] as const)
      .reverse()
      .map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ") +
    " Z"
  const ticks = [0, 1, 2, 3, 4].map((i) => (yMax / 4) * i)
  const d = (x: number) => `${fmtEur(lang, x)} ${x >= 0 ? t.saved : t.more}`
  const colour = saving < -0.005 ? "#A3361B" : "#1D6B45"
  const xp = hover >= 0 ? ((hover + 1) / 12) * 100 : 0

  return (
    <section aria-labelledby="projection-h" className="flex flex-col gap-4 rounded-[20px] border border-bk-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <h2 id="projection-h" className="m-0 font-display text-[22px] font-semibold">
            {t.projH}
          </h2>
          <p className="m-0 text-sm leading-normal text-bk-muted">{t.projSub}</p>
        </div>
        <div className="flex flex-wrap gap-3.5 text-[13px] text-bk-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0 w-[18px] border-t-2 border-dashed border-bk-muted" />
            {t.today}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-[3px] w-[18px] rounded-sm bg-bk-ink" />
            {t.next}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-3.5 rounded-sm bg-bk-fixed" />
            {t.projBand}
          </span>
        </div>
      </div>

      <div className="flex gap-2.5">
        <div aria-hidden="true" className="relative w-[52px] shrink-0 text-xs tabular-nums text-bk-muted" style={{ height: H }}>
          {ticks.map((v) => (
            <span key={v} className="absolute right-0" style={{ top: Y(v) - 8 }}>
              {fmtEur(lang, v, 0)}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {/* Focusable for keyboards: arrow keys step through the months and the tooltip is read out. */}
          <div
            role="group"
            tabIndex={0}
            aria-label={`${t.projH}: ${t.today} ${fmtEur(lang, today[11])}, ${t.next} ${fmtEur(lang, next[11])}. ${t.chartKeys}`}
            className="relative rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-bk-ink focus-visible:ring-offset-4"
            style={{ height: H }}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHover(-1)}
            onFocus={() => setHover((h) => (h < 0 ? 11 : h))}
            onBlur={() => setHover(-1)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: -1, ArrowRight: 1, Home: -12, End: 12 }[e.key]
              if (step === undefined) return
              e.preventDefault()
              setHover((h) => Math.max(0, Math.min(11, (h < 0 ? 11 : h) + step)))
            }}
          >
            {ticks.map((v, i) => (
              <div key={v} className={`absolute inset-x-0 h-px ${i === 0 ? "bg-[#9AA0A8]" : "bg-bk-rule"}`} style={{ top: Y(v) }} />
            ))}
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
              <path d={band} fill="#C9CCD2" fillOpacity={0.55} stroke="none" />
              <path d={line(today)} fill="none" stroke="#5A606B" strokeWidth={2} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
              <path d={line(next)} fill="none" stroke="#17191E" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </svg>
            {hover >= 0 && (
              <>
                <div className="absolute inset-y-0 w-px bg-[#9AA0A8]" style={{ left: `${xp}%` }} />
                <div className="absolute -ml-[5px] -mt-[5px] box-border h-2.5 w-2.5 rounded-full border-2 border-bk-muted bg-white" style={{ left: `${xp}%`, top: Y(today[hover]) }} />
                <div className="absolute -ml-[5px] -mt-[5px] h-2.5 w-2.5 rounded-full bg-bk-ink" style={{ left: `${xp}%`, top: Y(next[hover]) }} />
                <div
                  role="status"
                  className="pointer-events-none absolute top-2 flex flex-col gap-0.5 whitespace-nowrap rounded-[10px] border border-bk-line bg-white px-3 py-2.5 text-[13px] shadow-[0_4px_14px_rgba(23,25,30,0.08)]"
                  style={xp > 60 ? { right: `${100 - xp + 1.5}%` } : { left: `${xp + 1.5}%` }}
                >
                  <span className="font-semibold">{`${t.tipEnd} ${t.monthsLong[hover]}`}</span>
                  <span>{`${t.today}: ${fmtEur(lang, today[hover])}`}</span>
                  <span>{`${t.next}: ${fmtEur(lang, next[hover])}`}</span>
                  <span className="font-semibold" style={{ color: colour }}>
                    {d(today[hover] - next[hover])}
                  </span>
                </div>
              </>
            )}
            <div className="absolute inset-0 flex">
              {today.map((_, i) => (
                <div key={i} className="h-full flex-1" onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} />
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="flex justify-between text-xs text-bk-muted">
            {t.monthsShort.map((m, i) => (
              <span key={m} className="flex-1 text-right">
                {/* Phones only have room for the quarter ends. */}
                <span className={i % 3 === 2 ? "" : "hidden sm:inline"}>{m}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="m-0 text-[15px] text-bk-body">
        {t.projSummary(fmtEur(lang, saving), fmtEur(lang, Math.min(savingLow, savingHigh)), fmtEur(lang, Math.max(savingLow, savingHigh)), saving >= 0 ? t.saved : t.more)}
      </p>
    </section>
  )
}
