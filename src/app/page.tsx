"use client"

import Link from "next/link"
import { SiteHeader } from "@/components/site/SiteHeader"
import { Arrow, primaryButton } from "@/components/site/Arrow"
import { useCopy, useLang } from "@/lib/i18n/LangProvider"
import { fmtEur, fmtNum } from "@/lib/i18n/format"
import { BUILDING_AREA_M2, LINE_COUNT, TOTAL, UNIT_AREA_M2, YEAR, block } from "@/lib/statement/statement"
import billData from "@/lib/demo/billFromExcel.demo.json"

const copy = {
  de: {
    h1: "Einmal im Jahr kommt ein Brief, den kaum jemand lesen kann.",
    lead: "Einmal im Jahr schickt die Vermietung eine Abrechnung: was das Haus für Wasser, Heizung, Müll und Steuern ausgegeben hat und wie viel davon jede Wohnung zahlt. Wie dein Anteil berechnet wird, steht in Tabellen voller Fachbegriffe. Darum lesen die meisten nur die letzte Zeile: wie viel sie nachzahlen oder zurückbekommen. Dieses Tool nimmt eine echte Abrechnung auseinander und beantwortet drei Fragen:",
    questions: ["Wie kommt mein Anteil zustande?", "Welcher Teil hängt von mir ab?", "Was würde eine andere Gewohnheit ändern, in Euro?"],
    cta: "Hier starten",
    ctaNote: "Etwa 2 Minuten, mit einer Beispiel-Abrechnung",
    figLabel: "Ausschnitt einer Betriebskostenabrechnung mit den drei Fragen markiert",
    docKind: "Ausschnitt, anonymisiert",
    more: (n: number) => `+ ${n} weitere Positionen`,
    foot: `Eine Demo mit einer echten, anonymisierten Abrechnung aus ${YEAR}. Schätzung, keine Rechtsberatung.`,
  },
  en: {
    h1: "Once a year, a letter arrives that few tenants can read.",
    lead: "Once a year, the landlord sends a statement of what the building spent on water, heating, rubbish and tax, and how much of that each flat pays. How your share is worked out is buried in tables full of jargon, so most tenants only read the last line: what they owe or get back. This tool takes a real statement apart and answers three questions:",
    questions: ["How is my share worked out?", "Which part depends on what I do?", "What would a different habit change, in euros?"],
    cta: "Start here",
    ctaNote: "About 2 minutes, with a sample statement",
    figLabel: "Excerpt of an annual utility costs statement with the three questions marked",
    docKind: "Excerpt, anonymised",
    more: (n: number) => `+ ${n} more items`,
    foot: `A demo with a real, anonymised statement from ${YEAR}. An estimate, not legal advice.`,
  },
}

function Marker({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bk-ink font-sans text-[11px] font-bold normal-case text-white">
      {n}
    </span>
  )
}

/** The excerpt is a facsimile of the German original, so it stays German in both languages. */
function StatementExcerpt({ label, kind, more, lang }: { label: string; kind: string; more: string; lang: string }) {
  const de = (v: number, d = 2) => fmtEur("de", v, d)
  const other = (name: string) => billData.billInputs.otherCosts.find((o) => o.label === name)!.unitEur
  const areaKey = `Fläche ${fmtNum("de", UNIT_AREA_M2, 1)} / ${fmtNum("de", BUILDING_AREA_M2, 1)} m²`
  const split = `${Math.round(billData.billInputs.heating.baseShare * 100)} % Fläche / ${Math.round(billData.billInputs.heating.variableShare * 100)} % Verbrauch`
  const lines = [
    { name: "Heizung", key: split, amount: block("heating").total, mark: true },
    { name: "Warmwasser", key: split, amount: block("hotWater").total },
    { name: "Kaltwasser, Abwasser", key: "m³ lt. Zähler, Fläche", amount: block("coldWater").total },
    { name: "Müllbeseitigung", key: areaKey, amount: other("Müllbeseitigung") },
    { name: "Grundsteuer", key: areaKey, amount: other("Grundsteuer") },
  ]
  return (
    <figure
      aria-label={label}
      lang="de"
      className="m-0 flex min-w-0 flex-[1_1_440px] -rotate-[0.6deg] flex-col gap-3.5 rounded-md border border-[#DCDCD6] bg-white px-[22px] py-7 shadow-[0_18px_40px_rgba(23,25,30,0.10)] sm:px-[26px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span lang={lang} className="text-xs uppercase tracking-[0.04em] text-bk-muted">{kind}</span>
          <span className="text-lg font-semibold">Betriebskostenabrechnung {YEAR}</span>
        </div>
        <span className="text-right text-[13px] leading-snug text-bk-muted">
          01.01.{YEAR} bis 31.12.{YEAR}
          <br />
          Wohnfläche {fmtNum("de", UNIT_AREA_M2, 1)} m²
        </span>
      </div>
      <div className="flex justify-between gap-3 border-b border-t-2 border-b-[#DCDCD6] border-t-bk-ink py-2 text-xs font-semibold uppercase tracking-[0.03em] text-bk-body">
        <span className="inline-flex items-center gap-2">
          Kostenart, Umlageschlüssel <Marker n={1} />
        </span>
        <span>Ihr Anteil</span>
      </div>
      {lines.map((l) => (
        <div key={l.name} className="flex items-start justify-between gap-3 border-b border-dotted border-[#DCDCD6] pb-2.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[15px] font-medium">{l.name}</span>
            <span className="inline-flex items-center gap-2 font-mono text-xs text-bk-muted">
              {l.key}
              {l.mark && <Marker n={2} />}
            </span>
          </div>
          <span className="whitespace-nowrap font-mono text-[15px] tabular-nums">{de(l.amount)}</span>
        </div>
      ))}
      <span lang={lang} className="text-[13px] text-bk-muted">{more}</span>
      <div className="flex items-center justify-between gap-3 border-t-2 border-bk-ink pt-2">
        <span className="inline-flex items-center gap-2 text-[15px] font-semibold">
          Summe Ihr Anteil <Marker n={3} />
        </span>
        <span className="font-mono text-lg font-bold tabular-nums">{de(TOTAL)}</span>
      </div>
    </figure>
  )
}

export default function LandingPage() {
  const t = useCopy(copy)
  const { lang } = useLang()
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-wrap items-center gap-x-14 gap-y-12 px-5 pb-14 pt-10 sm:pt-16">
        <section className="flex min-w-0 flex-[1_1_360px] flex-col gap-5">
          <h1 className="m-0 font-display text-[clamp(32px,4.6vw,50px)] font-semibold leading-[1.08] tracking-[-0.02em]">{t.h1}</h1>
          <p className="m-0 text-lg leading-[1.55] text-bk-body">{t.lead}</p>
          <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
            {t.questions.map((q, i) => (
              <li key={q} className="flex items-baseline gap-3 text-base leading-[1.45]">
                <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 translate-y-[5px] items-center justify-center rounded-full bg-bk-ink text-[13px] font-bold text-white">
                  {i + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
            <Link href="/upload/" className={primaryButton}>
              {t.cta}
              <Arrow />
            </Link>
            <span className="text-sm text-bk-muted">{t.ctaNote}</span>
          </div>
        </section>
        <StatementExcerpt label={t.figLabel} kind={t.docKind} more={t.more(LINE_COUNT - 5)} lang={lang} />
      </main>
      <footer className="mx-auto w-full max-w-[1120px] px-5 pb-10">
        <p className="m-0 border-t border-bk-line pt-5 text-sm leading-normal text-bk-muted">
          {t.foot}
        </p>
      </footer>
    </div>
  )
}
