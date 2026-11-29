"use client"

import Link from "next/link"
import { useState } from "react"
import { SiteHeader } from "@/components/site/SiteHeader"
import { Arrow, primaryButton } from "@/components/site/Arrow"
import { DotAgainstAverage } from "@/components/charts/DotAgainstAverage"
import { useCopy, useLang } from "@/lib/i18n/LangProvider"
import { fmtEur, fmtNum, fmtPct } from "@/lib/i18n/format"
import { SOURCES } from "@/lib/statement/benchmarks"
import { BLOCKS, BlockId, DAYS, OTHER_COSTS, TOTAL, USAGE_COMPARISON, USAGE_TOTAL, UNIT_AREA_M2, YEAR, block } from "@/lib/statement/statement"

const COLOUR: Record<BlockId, string> = { other: "#B9BEC6", heating: "#E3A21A", hotWater: "#C8551F", coldWater: "#2F7CC0" }
const OTHER_SCALE_MAX = 4

const copy = {
  de: {
    h1: `Abrechnung ${YEAR}`,
    period: `1. Januar bis 31. Dezember ${YEAR}, ${DAYS} Tage`,
    periodLabel: "Zeitraum",
    year: "Jahr",
    month: "Monat",
    totalLabel: "Gesamtkosten",
    perYear: "im Jahr",
    perMonth: "im Monat",
    blocks: { other: "Sonstige Betriebskosten", heating: "Heizung", hotWater: "Warmwasser", coldWater: "Kaltwasser" } as Record<BlockId, string>,
    influence: (x: string) => `${x} hängen von deinem Verbrauch ab`,
    influenceSub: "Der Rest wird nach Wohnfläche verteilt. Sparen wirkt nur auf den farbigen Teil.",
    usage: "Verbrauch",
    fixed: "fix",
    legendVar: "Verbrauch (farbig je Bereich)",
    legendFix: "Nach Fläche (fix)",
    compareH: "Dein Verbrauch im Vergleich",
    compareSub: "Jede Zeile hat ihre eigene Skala.",
    source: "Quelle:",
    compare: [
      ["Heizung und Warmwasser", "pro m²"],
      ["Warmwasser", "pro Person"],
      ["Kaltwasser", "pro Person"],
    ],
    perDay: "L pro Tag",
    legendBelow: "Unter Durchschnitt",
    legendAbove: "Über Durchschnitt",
    legendAvg: "Durchschnitt",
    otherH: "Sonstige Kosten im Vergleich",
    otherSub: (n: number, of: number, x: string) =>
      `${n} von ${of} Positionen liegen über dem deutschen Durchschnitt, zusammen ${x} mehr im Jahr. Alle werden nach Fläche verteilt.`,
    colItem: "Position, Kosten im Jahr",
    colM2: "€/m² im Jahr",
    avgWord: "Ø",
    footPre: "Ø:",
    footPost: "Gebäude- und Haftpflichtversicherung zusammengefasst, wie im Mieterbund-Wert.",
    cta: "Was spart kürzeres Duschen?",
    rows: {
      Gebäudereinigung: "Gebäudereinigung",
      Müllbeseitigung: "Müllbeseitigung",
      Grundsteuer: "Grundsteuer",
      Gartenpflege: "Gartenpflege",
      Versicherungen: "Versicherungen (Gebäude, Haftpflicht)",
      "Schnee-/Glatteisbeseitigung": "Schnee- und Glatteisbeseitigung",
      Hauswartleistungen: "Hauswart",
      Schornsteinreinigung: "Schornsteinreinigung",
      Straßenreinigung: "Straßenreinigung",
      "Wartung Lüftungsanlage": "Wartung Lüftungsanlage",
      Beleuchtung: "Beleuchtung",
      "Wartung Rauchwarnmelder": "Wartung Rauchwarnmelder",
      Niederschlagswasser: "Niederschlagswasser",
    } as Record<string, string>,
  },
  en: {
    h1: `Statement ${YEAR}`,
    period: `1 January to 31 December ${YEAR}, ${DAYS} days`,
    periodLabel: "Period",
    year: "Year",
    month: "Month",
    totalLabel: "Total costs",
    perYear: "a year",
    perMonth: "a month",
    blocks: { other: "Other costs", heating: "Heating", hotWater: "Hot water", coldWater: "Cold water" } as Record<BlockId, string>,
    influence: (x: string) => `${x} depends on your usage`,
    influenceSub: "The rest is split by floor area. Saving only affects the coloured part.",
    usage: "usage",
    fixed: "fixed",
    legendVar: "Usage (colour per cost type)",
    legendFix: "Split by floor area (fixed)",
    compareH: "Your usage against the average",
    compareSub: "Each row has its own scale.",
    source: "Source:",
    compare: [
      ["Heating and hot water", "per m²"],
      ["Hot water", "per person"],
      ["Cold water", "per person"],
    ],
    perDay: "L a day",
    legendBelow: "Below average",
    legendAbove: "Above average",
    legendAvg: "Average",
    otherH: "Other costs against the average",
    otherSub: (n: number, of: number, x: string) =>
      `${n} of ${of} items are above the German average, together ${x} more a year. All are split by floor area.`,
    colItem: "Item, cost a year",
    colM2: "€/m² a year",
    avgWord: "avg",
    footPre: "Average:",
    footPost: "Building and liability insurance are combined, as in the association’s figure.",
    cta: "What do shorter showers save?",
    rows: {
      Gebäudereinigung: "Building cleaning",
      Müllbeseitigung: "Waste disposal",
      Grundsteuer: "Property tax",
      Gartenpflege: "Gardening",
      Versicherungen: "Insurance (building, liability)",
      "Schnee-/Glatteisbeseitigung": "Snow and ice clearing",
      Hauswartleistungen: "Caretaker",
      Schornsteinreinigung: "Chimney sweeping",
      Straßenreinigung: "Street cleaning",
      "Wartung Lüftungsanlage": "Ventilation maintenance",
      Beleuchtung: "Lighting",
      "Wartung Rauchwarnmelder": "Smoke alarm maintenance",
      Niederschlagswasser: "Rainwater drainage",
    } as Record<string, string>,
  },
}

const card = "flex flex-col rounded-[20px] border border-bk-line bg-white p-5 sm:p-7"
const h2 = "m-0 font-display text-2xl font-semibold"
const sub = "m-0 text-[15px] leading-normal text-bk-muted"

export default function BillPage() {
  const t = useCopy(copy)
  const { lang } = useLang()
  const [perMonth, setPerMonth] = useState(false)
  const eur = (v: number) => fmtEur(lang, perMonth ? v / 12 : v)

  const toggle = (on: boolean) =>
    "min-h-10 min-w-[76px] rounded-[9px] px-4 text-[15px] font-semibold " + (on ? "bg-bk-ink text-white" : "bg-transparent text-bk-body hover:bg-bk-soft")

  const otherMax = block("other").total
  const influenceOrder: BlockId[] = ["heating", "hotWater", "coldWater", "other"]

  const cmp = USAGE_COMPARISON
  const compareRows = [
    { v: cmp.heatingHotWaterPerM2, max: 20, money: true, src: SOURCES.heizspiegel },
    { v: cmp.hotWaterLPerDay, max: 40, money: false, src: SOURCES.warmwasserspiegel },
    { v: cmp.coldWaterLPerDay, max: 100, money: false, src: SOURCES.bdew },
  ].map((r, i) => {
    const [label, per] = t.compare[i]
    const value = r.money ? `${fmtEur(lang, r.v.value)}/m²` : `${fmtNum(lang, r.v.value, 0)} ${t.perDay}`
    const avg = `${t.avgWord} ${r.money ? `${fmtEur(lang, r.v.avg, 0)}/m²` : `${fmtNum(lang, r.v.avg, 0)} L ${per}`}`
    return { ...r, label, value, avg }
  })

  const above = OTHER_COSTS.filter((o) => o.perM2 > o.avgPerM2 + 1e-9)
  const aboveSum = above.reduce((s, o) => s + (o.perM2 - o.avgPerM2) * UNIT_AREA_M2, 0)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader step={1} />
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-5 pb-16 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="m-0 font-display text-4xl font-semibold tracking-[-0.01em]">{t.h1}</h1>
            <p className="m-0 text-[15px] text-bk-muted">{t.period}</p>
          </div>
          <div role="group" aria-label={t.periodLabel} className="inline-flex gap-1 rounded-xl border border-bk-line bg-white p-1">
            <button type="button" aria-pressed={!perMonth} onClick={() => setPerMonth(false)} className={toggle(!perMonth)}>
              {t.year}
            </button>
            <button type="button" aria-pressed={perMonth} onClick={() => setPerMonth(true)} className={toggle(perMonth)}>
              {t.month}
            </button>
          </div>
        </div>

        <section aria-label={t.totalLabel} className={`${card} gap-[22px]`}>
          <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2">
            <span className="font-display text-[44px] font-semibold leading-none tabular-nums sm:text-[52px]">{eur(TOTAL)}</span>
            <span className="text-[17px] text-bk-muted">{perMonth ? t.perMonth : t.perYear}</span>
          </div>
          <div
            role="img"
            aria-label={BLOCKS.map((b) => `${t.blocks[b.id]} ${fmtPct(lang, b.total / TOTAL)}`).join(", ")}
            className="flex h-5 gap-[3px] overflow-hidden rounded-full"
          >
            {BLOCKS.map((b) => (
              <div key={b.id} style={{ flex: `${b.total} 1 0`, background: COLOUR[b.id] }} />
            ))}
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-6 gap-y-4">
            {BLOCKS.map((b) => (
              <div key={b.id} className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-[15px] text-bk-body">
                  <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: COLOUR[b.id] }} />
                  {t.blocks[b.id]}
                </span>
                <span className="flex items-baseline gap-2">
                  <span className="text-[22px] font-semibold tabular-nums">{eur(b.total)}</span>
                  <span className="text-sm text-bk-muted">{fmtPct(lang, b.total / TOTAL)}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="influence-h" className={`${card} gap-[22px]`}>
          <div className="flex flex-col gap-1.5">
            <h2 id="influence-h" className={h2}>
              {t.influence(eur(USAGE_TOTAL))}
            </h2>
            <p className={sub}>{t.influenceSub}</p>
          </div>
          <div className="flex flex-col gap-[18px]">
            {influenceOrder.map((id) => {
              const b = block(id)
              return (
                <div key={id} className="flex flex-col gap-2">
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[15px]">
                    <span className="font-semibold">{t.blocks[id]}</span>
                    <span className="tabular-nums text-bk-sub">
                      {b.usage > 0 ? `${eur(b.usage)} ${t.usage}, ${eur(b.fixed)} ${t.fixed}` : `${eur(b.total)} ${t.fixed}`}
                    </span>
                  </div>
                  <div aria-hidden="true" className="h-3.5 overflow-hidden rounded-full bg-bk-soft">
                    <div className="flex h-full" style={{ width: `${(b.total / otherMax) * 100}%` }}>
                      <div style={{ flex: `0 0 ${(b.usage / b.total) * 100}%`, background: COLOUR[id] }} />
                      <div className="flex-1 bg-bk-fixed" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-4 text-[13px] text-bk-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-bk-cold" />
              {t.legendVar}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-bk-fixed" />
              {t.legendFix}
            </span>
          </div>
        </section>

        <section aria-labelledby="compare-h" className={`${card} gap-[18px]`}>
          <div className="flex flex-col gap-1.5">
            <h2 id="compare-h" className={h2}>
              {t.compareH}
            </h2>
            <p className={sub}>{t.compareSub}</p>
          </div>
          {compareRows.map((r) => (
            <div key={r.label} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-1.5">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-[1_1_220px]">
                <span className="text-[15px] font-semibold">{r.label}</span>
                <span className="text-[13px] text-bk-muted">
                  {t.source}{" "}
                  <a href={r.src.url} className="text-bk-link underline">
                    {r.src.label}
                  </a>
                </span>
              </div>
              <div className="order-3 basis-full sm:order-2 sm:flex-[999_1_280px] sm:basis-auto" role="img" aria-label={`${r.label}: ${r.value}, ${r.avg}`}>
                <DotAgainstAverage value={r.v.value} avg={r.v.avg} max={r.max} />
              </div>
              <div className="order-2 flex flex-none flex-col items-end tabular-nums sm:order-3 sm:flex-[0_0_150px]">
                <span className="text-base font-semibold">{r.value}</span>
                <span className="text-[13px] text-bk-muted">{r.avg}</span>
              </div>
            </div>
          ))}
          <Legend t={t} />
        </section>

        <section aria-labelledby="other-h" className={`${card} gap-4`}>
          <div className="flex flex-col gap-1.5">
            <h2 id="other-h" className={h2}>
              {t.otherH}
            </h2>
            <p className={sub}>{t.otherSub(above.length, OTHER_COSTS.length, fmtEur(lang, aboveSum, 0))}</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-bk-line pb-2 text-[13px] text-bk-muted">
            <span className="flex-1 sm:flex-[1_1_220px]">{t.colItem}</span>
            <span aria-hidden="true" className="order-3 flex basis-full justify-between sm:order-2 sm:flex-[999_1_280px] sm:basis-auto">
              <span>0</span>
              <span>{fmtEur(lang, OTHER_SCALE_MAX / 2, 0)}</span>
              <span>{fmtEur(lang, OTHER_SCALE_MAX, 0)}</span>
            </span>
            <span className="order-2 flex-none text-right sm:order-3 sm:flex-[0_0_150px]">{t.colM2}</span>
          </div>
          {OTHER_COSTS.map((o) => {
            const label = t.rows[o.key] ?? o.key
            const perM2 = fmtEur(lang, o.perM2)
            const avg = `${t.avgWord} ${fmtEur(lang, o.avgPerM2)}`
            return (
              <div key={o.key} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-1">
                <div className="flex min-w-0 flex-1 flex-col gap-px sm:flex-[1_1_220px]">
                  <span className="break-words text-[15px]">{label}</span>
                  <span className="text-[13px] tabular-nums text-bk-muted">{fmtEur(lang, o.cost)}</span>
                </div>
                <div className="order-3 basis-full sm:order-2 sm:flex-[999_1_280px] sm:basis-auto" role="img" aria-label={`${label}: ${perM2}, ${avg}`}>
                  <DotAgainstAverage value={o.perM2} avg={o.avgPerM2} max={OTHER_SCALE_MAX} height={28} />
                </div>
                <div className="order-2 flex flex-none flex-col items-end tabular-nums sm:order-3 sm:flex-[0_0_150px]">
                  <span className="text-[15px] font-semibold">{perM2}</span>
                  <span className="text-[13px] text-bk-muted">{avg}</span>
                </div>
              </div>
            )
          })}
          <Legend t={t} />
          <p className="m-0 text-[13px] leading-normal text-bk-muted">
            {t.footPre}{" "}
            <a href={SOURCES.mieterbund.url} className="text-bk-link underline">
              {SOURCES.mieterbund.label[lang]}
            </a>
            . {t.footPost}
          </p>
        </section>

        <div className="flex justify-end">
          <Link href="/calculator/" className={primaryButton}>
            {t.cta}
            <Arrow />
          </Link>
        </div>
      </main>
    </div>
  )
}

function Legend({ t }: { t: (typeof copy)["de"] }) {
  return (
    <div className="flex flex-wrap gap-4 text-[13px] text-bk-muted">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-bk-cold" />
        {t.legendBelow}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-bk-hot" />
        {t.legendAbove}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-3.5 w-[3px] bg-bk-ink" />
        {t.legendAvg}
      </span>
    </div>
  )
}
