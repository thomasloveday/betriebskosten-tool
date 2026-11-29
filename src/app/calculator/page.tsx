"use client"

import { useMemo, useState } from "react"
import { SiteHeader } from "@/components/site/SiteHeader"
import { useCopy, useLang } from "@/lib/i18n/LangProvider"
import { fmtEur, fmtNum } from "@/lib/i18n/format"
import { NEW_DEFAULT, Routine, TODAY_DEFAULT, Temp, leverBreakdown, saving, yearCurve, LIMITS } from "@/lib/calculator/showerPlan"
import { ASSUMPTION_SOURCES, copy } from "./copy"
import { RoutineEditor } from "./RoutineEditor"
import { LeverBreakdown } from "./LeverBreakdown"
import { YearChart } from "./YearChart"
import { DeltaBadge } from "./DeltaBadge"
import { useAnimatedNumber } from "./useAnimatedNumber"

const COOLER: Record<Temp, Temp> = { warm: "normal", normal: "cool", cool: "cool" }
const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, v))

/** Quick changes, each applied to today's routine. */
const PRESETS: ((r: Routine) => Partial<Routine>)[] = [
  (r) => ({ minutes: clamp(r.minutes - 2, LIMITS.minutes) }),
  (r) => ({ temp: COOLER[r.temp] }),
  (r) => ({ perWeek: clamp(r.perWeek - 2, LIMITS.perWeek) }),
  () => ({ lowFlow: true }),
  (r) => ({ minutes: clamp(r.minutes - 2, LIMITS.minutes), temp: COOLER[r.temp], perWeek: clamp(r.perWeek - 2, LIMITS.perWeek), lowFlow: true }),
]

export default function CalculatorPage() {
  const t = useCopy(copy)
  const { lang } = useLang()
  const [today, setToday] = useState(TODAY_DEFAULT)
  const [next, setNext] = useState(NEW_DEFAULT)
  const [info, setInfo] = useState(false)

  const result = useMemo(() => saving(today, next), [today, next])
  const breakdown = useMemo(() => leverBreakdown(today, next), [today, next])
  const curve = useMemo(() => yearCurve(today, next), [today, next])
  const { display, delta, deltaId } = useAnimatedNumber(result?.total ?? null)

  const onChange = (which: "today" | "next", patch: Partial<Routine>) =>
    (which === "today" ? setToday : setNext)((r) => ({ ...r, ...patch }))

  const shown = display ?? result?.total ?? 0
  // Label and colour follow the number on screen, so they flip as it crosses zero.
  const more = shown < -0.005
  const resultColour = more ? "#A3361B" : "#1D6B45"
  const sign = (v: number) => (v >= 0 ? "−" : "+")

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader step={2} />
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-5 px-5 pb-16 pt-8">
        <h1 className="m-0 font-display text-[28px] font-semibold tracking-[-0.01em] sm:text-[32px]">{t.h1}</h1>

        <section
          aria-label={t.resultAria}
          className="sticky top-0 z-10 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[20px] border border-bk-line bg-white px-5 py-4 shadow-[0_6px_20px_rgba(23,25,30,0.06)] sm:px-6 sm:py-5"
        >
          {result ? (
            <>
              <div className="flex flex-[1_1_220px] flex-col gap-0.5">
                <span className="text-sm font-semibold" style={{ color: resultColour }}>
                  {more ? t.extra : t.saving}
                </span>
                <span className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-[40px] font-semibold leading-[1.05] tabular-nums sm:text-[44px]" style={{ color: resultColour }}>
                    {fmtEur(lang, shown)}
                  </span>
                  <span className="text-base text-bk-sub">{t.perYear}</span>
                  <DeltaBadge lang={lang} delta={delta} id={deltaId} asCost={(result.total ?? 0) < -0.005} />
                </span>
                <span className="hidden text-[15px] tabular-nums text-bk-sub sm:block">{t.perMonth(fmtEur(lang, result.total / 12))}</span>
              </div>
              <div className="hidden flex-[1_1_320px] flex-wrap gap-x-7 gap-y-3 sm:flex">
                <Part colour="bg-bk-hot" label={t.hotWater} eur={`${sign(result.hotWaterEur)} ${fmtEur(lang, result.hotWaterEur)}`} m3={`${sign(result.hotWaterM3)} ${fmtNum(lang, result.hotWaterM3)} m³`} />
                <Part colour="bg-bk-cold" label={t.water} eur={`${sign(result.waterEur)} ${fmtEur(lang, result.waterEur)}`} m3={`${sign(result.waterM3)} ${fmtNum(lang, result.waterM3)} m³`} />
              </div>
            </>
          ) : (
            <p className="m-0 text-base text-bk-sub">{t.invalid}</p>
          )}
        </section>

        <RoutineEditor t={t} today={today} next={next} onChange={onChange} onPreset={(i) => setNext({ ...today, ...PRESETS[i](today) })} />

        {result && breakdown && curve && (
          <>
            <LeverBreakdown t={t} lang={lang} today={today} next={next} breakdown={breakdown} display={shown} delta={delta} deltaId={deltaId} />
            <YearChart t={t} lang={lang} curve={curve} saving={result.total} />
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            aria-expanded={info}
            aria-controls="assumptions"
            onClick={() => setInfo((v) => !v)}
            className="min-h-11 rounded-[10px] border border-bk-control bg-white px-4 text-[15px] font-medium hover:bg-bk-soft"
          >
            {info ? t.hide : t.show}
          </button>
          <button
            type="button"
            onClick={() => {
              setToday(TODAY_DEFAULT)
              setNext(NEW_DEFAULT)
            }}
            className="min-h-11 px-3 text-[15px] text-bk-sub underline"
          >
            {t.reset}
          </button>
        </div>

        {info && (
          <section id="assumptions" aria-label={t.infoAria} className="flex flex-col gap-3.5 rounded-[20px] border border-bk-line bg-white p-6 text-[15px] leading-normal">
            <p className="m-0 text-bk-body">{t.infoText}</p>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-6 gap-y-2.5 p-0">
              {t.assumptions.map(([pre, val, post, src]) => (
                <li key={val}>
                  {pre}
                  <b>{val}</b>
                  {post}
                  {src && (
                    <>
                      {" ("}
                      <a href={ASSUMPTION_SOURCES[src]} className="text-bk-link underline">
                        {src}
                      </a>
                      {")"}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}

function Part({ colour, label, eur, m3 }: { colour: string; label: string; eur: string; m3: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="inline-flex items-center gap-2 text-sm text-bk-sub">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-[3px] ${colour}`} />
        {label}
      </span>
      <span className="text-lg font-semibold tabular-nums">{eur}</span>
      <span className="text-[13px] tabular-nums text-bk-muted">{m3}</span>
    </div>
  )
}
