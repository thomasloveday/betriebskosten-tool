"use client"

import { LIMITS, Routine, TEMPS, Temp } from "@/lib/calculator/showerPlan"
import type { CalcCopy } from "./copy"

type Props = {
  t: CalcCopy
  today: Routine
  next: Routine
  onChange: (which: "today" | "next", patch: Partial<Routine>) => void
  onPreset: (i: number) => void
}

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, v))

/** A changed value in the new routine gets a heavier border, so the differences stand out. */
const outline = (changed: boolean) => (changed ? "border-2 border-bk-ink" : "border border-bk-control")

function Stepper({
  value,
  label,
  onStep,
  less,
  more,
  changed,
  wide,
}: {
  value: string
  label: string
  onStep: (d: number) => void
  less: string
  more: string
  changed: boolean
  wide?: boolean
}) {
  const btn = "h-10 w-10 shrink-0 rounded-full text-xl text-bk-ink hover:bg-bk-soft"
  return (
    <span
      role="group"
      aria-label={label}
      className={`box-border inline-flex h-11 items-center rounded-full bg-white ${outline(changed)} ${wide ? "w-full justify-between text-[17px]" : ""}`}
    >
      <button type="button" aria-label={less} onClick={() => onStep(-1)} className={btn}>
        −
      </button>
      <span aria-live="polite" className={`text-center font-semibold tabular-nums ${wide ? "" : "min-w-[56px]"}`}>
        {value}
      </span>
      <button type="button" aria-label={more} onClick={() => onStep(1)} className={btn}>
        +
      </button>
    </span>
  )
}

function Select<V extends string>({
  value,
  label,
  options,
  onChange,
  changed,
  wide,
}: {
  value: V
  label: string
  options: [V, string][]
  onChange: (v: V) => void
  changed: boolean
  wide?: boolean
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as V)}
      className={`box-border h-11 cursor-pointer rounded-full bg-white font-semibold text-bk-ink ${outline(changed)} ${
        wide ? "w-full min-w-0 pl-3 pr-2 text-[15px]" : "px-3 text-[17px]"
      }`}
    >
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  )
}

/**
 * Today and the new routine. From the small breakpoint up each routine reads as a sentence
 * with the controls in it; on phones the two routines sit side by side, one row per question.
 */
export function RoutineEditor({ t, today, next, onChange, onPreset }: Props) {
  const rows = [
    { which: "today" as const, r: today, title: t.today },
    { which: "next" as const, r: next, title: t.next },
  ]
  const tag = (isNew: boolean) =>
    "self-start rounded-md px-2.5 py-[3px] text-xs font-bold uppercase tracking-[0.06em] " +
    (isNew ? "bg-bk-ink text-white" : "border border-[#9AA0A8] text-bk-body")
  const changed = (which: "today" | "next", k: keyof Routine) => which === "next" && next[k] !== today[k]
  const ctl = (which: "today" | "next", title: string, wide?: boolean) => {
    const r = which === "today" ? today : next
    const name = (s: string) => `${title}: ${s}`
    return {
      perWeek: (
        <Stepper
          wide={wide}
          value={`${r.perWeek} ×`}
          label={name(t.controls.perWeek)}
          less={name(t.controls.less.perWeek)}
          more={name(t.controls.more.perWeek)}
          changed={changed(which, "perWeek")}
          onStep={(d) => onChange(which, { perWeek: clamp(r.perWeek + d, LIMITS.perWeek) })}
        />
      ),
      minutes: (
        <Stepper
          wide={wide}
          value={`${r.minutes} ${t.minUnit}`}
          label={name(t.controls.minutes)}
          less={name(t.controls.less.minutes)}
          more={name(t.controls.more.minutes)}
          changed={changed(which, "minutes")}
          onStep={(d) => onChange(which, { minutes: clamp(r.minutes + d, LIMITS.minutes) })}
        />
      ),
      temp: (
        <Select<Temp>
          wide={wide}
          value={r.temp}
          label={name(t.controls.temp)}
          options={TEMPS.map((v) => [v, t.tempOpts[v]])}
          changed={changed(which, "temp")}
          onChange={(temp) => onChange(which, { temp })}
        />
      ),
      head: (
        <Select<"low" | "standard">
          wide={wide}
          value={r.lowFlow ? "low" : "standard"}
          label={name(t.controls.head)}
          options={[
            ["low", (wide ? t.headOptsShort : t.headOpts).low],
            ["standard", (wide ? t.headOptsShort : t.headOpts).standard],
          ]}
          changed={changed(which, "lowFlow")}
          onChange={(v) => onChange(which, { lowFlow: v === "low" })}
        />
      ),
    }
  }

  return (
    <section aria-labelledby="routine-h" className="flex flex-col gap-1 rounded-[20px] border border-bk-line bg-white px-[18px] py-5 sm:p-6">
      <div className="flex flex-col gap-1 pb-3">
        <h2 id="routine-h" className="m-0 font-display text-[22px] font-semibold">
          {t.routineH}
        </h2>
        <p className="m-0 text-[15px] leading-normal text-bk-sub">{t.routineSub}</p>
      </div>

      {/* Sentence layout, small breakpoint and up. */}
      <div className="hidden sm:block">
        {rows.map(({ which, title }) => {
          const c = ctl(which, title)
          return (
            <div key={which} className="flex flex-col gap-3 border-t border-bk-rule py-[18px]">
              <span className={tag(which === "next")}>{title}</span>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5 text-[19px] leading-[1.4]">
                <span>{t.sentence[0]}</span>
                {c.perWeek}
                <span>{t.sentence[1]}</span>
                {c.minutes}
                <span>{t.sentence[2]}</span>
                {c.temp}
                <span>{t.sentence[3]}</span>
                {c.head}
              </div>
            </div>
          )
        })}
      </div>

      {/* Phone layout: one row per question, today left and new right. */}
      <div className="flex flex-col sm:hidden">
        <div className="grid grid-cols-2 gap-2 pb-2.5">
          <span className={tag(false)}>{t.today}</span>
          <span className={tag(true)}>{t.next}</span>
        </div>
        {(["perWeek", "minutes", "temp", "head"] as const).map((k) => {
          const a = ctl("today", t.today, true)
          const b = ctl("next", t.next, true)
          return (
            <div key={k} className="flex flex-col gap-2 border-t border-bk-rule py-3.5">
              <span className="text-[15px] font-medium text-bk-body">{t.fields[k]}</span>
              <div className="grid grid-cols-2 gap-2">
                {a[k]}
                {b[k]}
              </div>
            </div>
          )
        })}
      </div>

      <div className="-mx-[18px] flex items-center gap-2 overflow-x-auto border-t border-bk-rule px-[18px] pt-3.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <span className="mr-1 shrink-0 text-sm text-bk-sub">{t.presetsLabel}</span>
        {t.presets.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => onPreset(i)}
            className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-bk-control bg-white px-3.5 text-[15px] font-medium text-bk-ink hover:bg-bk-soft"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
