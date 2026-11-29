"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { SiteHeader } from "@/components/site/SiteHeader"
import { Arrow, primaryButton } from "@/components/site/Arrow"
import { useCopy, useLang } from "@/lib/i18n/LangProvider"
import { fmtEur } from "@/lib/i18n/format"
import { LINE_COUNT, TOTAL, YEAR } from "@/lib/statement/statement"

const copy = {
  de: {
    h1: "Abrechnung hochladen",
    lead: "Deine jährliche Betriebskostenabrechnung vom Vermieter, als PDF oder Foto. Das Tool erkennt die Kosten, die Verteilerschlüssel und deinen Anteil.",
    demoTitle: "Das ist eine Demo.",
    demoText: `Es wird nichts hochgeladen. Egal was du wählst, wir nutzen eine anonymisierte Beispiel-Abrechnung aus ${YEAR}, damit du den Ablauf siehst.`,
    dropTitle: "Abrechnung hier ablegen",
    dropSub: "PDF, JPG oder PNG",
    pickFile: "Datei auswählen",
    takePhoto: "Foto aufnehmen",
    or: "oder",
    useSample: "Mit Beispiel-Abrechnung starten",
    progressLabel: "Abrechnung wird gelesen",
    fileName: `beispiel-abrechnung-${YEAR}.pdf`,
    fileSub: "Beispiel-Abrechnung, anonymisiert",
    tasks: ["Datei lesen", "Kostenpositionen erkennen", "Verteilerschlüssel prüfen", "Deinen Anteil berechnen"],
    waiting: "wartet",
    running: "läuft",
    ok: "fertig",
    doneTitle: "Abrechnung erkannt",
    found: ["Zeitraum", "Kostenpositionen", "Dein Anteil"],
    again: "Neu starten",
    toBill: "Zur Abrechnung",
  },
  en: {
    h1: "Upload your statement",
    lead: "Your annual utility costs statement (Betriebskostenabrechnung) from your landlord, as a PDF or a photo. The tool picks out the costs, the split keys and your share.",
    demoTitle: "This is a demo.",
    demoText: `Nothing is uploaded. Whatever you choose, we use an anonymised sample statement from ${YEAR} so you can see how it works.`,
    dropTitle: "Drop your statement here",
    dropSub: "PDF, JPG or PNG",
    pickFile: "Choose file",
    takePhoto: "Take photo",
    or: "or",
    useSample: "Start with the sample statement",
    progressLabel: "Reading the statement",
    fileName: `sample-statement-${YEAR}.pdf`,
    fileSub: "Sample statement, anonymised",
    tasks: ["Reading the file", "Finding the cost items", "Checking the split keys", "Working out your share"],
    waiting: "waiting",
    running: "running",
    ok: "done",
    doneTitle: "Statement read",
    found: ["Period", "Cost items", "Your share"],
    again: "Start again",
    toBill: "View the statement",
  },
}

const STEP_MS = 900
type Phase = "idle" | "busy" | "done"

const secondaryButton =
  "min-h-12 rounded-xl border border-bk-control bg-white px-[18px] text-base font-medium text-bk-ink hover:bg-bk-soft"

/**
 * Simulated upload: every choice runs the same timed reading steps and then uses the
 * sample statement. Nothing is read from the device, and the page says so up front.
 */
export default function UploadPage() {
  const t = useCopy(copy)
  const { lang } = useLang()
  const [phase, setPhase] = useState<Phase>("idle")
  const [step, setStep] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => () => clearInterval(timer.current), [])

  const taskCount = t.tasks.length
  useEffect(() => {
    if (phase === "busy" && step >= taskCount) {
      clearInterval(timer.current)
      setPhase("done")
    }
  }, [phase, step, taskCount])

  const start = () => {
    clearInterval(timer.current)
    setPhase("busy")
    setStep(0)
    timer.current = setInterval(() => setStep((s) => s + 1), STEP_MS)
  }

  const reset = () => {
    clearInterval(timer.current)
    setPhase("idle")
    setStep(0)
  }

  const progress = Math.min(100, Math.round(((step + (phase === "busy" ? 0.5 : 0)) / t.tasks.length) * 100))
  const found = [String(YEAR), String(LINE_COUNT), fmtEur(lang, TOTAL)]

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader step={0} />
      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-5 px-5 pb-16 pt-12">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-display text-4xl font-semibold tracking-[-0.01em]">{t.h1}</h1>
          <p className="m-0 text-[17px] leading-normal text-bk-sub">{t.lead}</p>
        </div>

        <div role="note" className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2.5 rounded-[14px] border border-bk-line bg-white px-[18px] py-4 text-[15px] leading-normal">
          <span className="shrink-0 rounded-md bg-bk-ink px-[9px] py-[3px] text-xs font-bold uppercase tracking-[0.06em] text-white">Demo</span>
          <span className="min-w-0 flex-[1_1_260px]">
            <b>{t.demoTitle}</b> <span className="text-bk-body">{t.demoText}</span>
          </span>
        </div>

        {phase === "idle" && (
          <section aria-label={t.h1} className="flex flex-col items-center gap-4 rounded-[20px] border-2 border-dashed border-bk-control bg-white px-6 py-10 text-center">
            <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bk-soft text-bk-body">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 15V4" />
                <path d="M7 9l5-5 5 5" />
                <path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
              </svg>
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-lg font-semibold">{t.dropTitle}</span>
              <span className="text-[15px] text-bk-muted">{t.dropSub}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button type="button" onClick={start} className={secondaryButton}>
                {t.pickFile}
              </button>
              <button type="button" onClick={start} className={secondaryButton}>
                {t.takePhoto}
              </button>
            </div>
            <span className="text-sm text-bk-muted">{t.or}</span>
            <button type="button" onClick={start} className={primaryButton}>
              {t.useSample}
            </button>
          </section>
        )}

        {phase === "busy" && (
          <section aria-live="polite" aria-label={t.progressLabel} className="flex flex-col gap-5 rounded-[20px] border border-bk-line bg-white p-7">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-bk-soft text-bk-body">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                  <path d="M14 3v5h5" />
                </svg>
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="break-all text-base font-semibold">{t.fileName}</span>
                <span className="text-sm text-bk-muted">{t.fileSub}</span>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-bk-soft" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={t.progressLabel}>
              <div className="h-full rounded-full bg-bk-ink transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
            </div>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {t.tasks.map((label, i) => {
                const done = i < step
                const active = i === step
                return (
                  <li key={label} className="flex items-center gap-3 text-base">
                    <span
                      aria-hidden="true"
                      className={
                        "flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-sm font-bold " +
                        (done ? "bg-bk-save text-white" : active ? "bg-bk-ink text-white" : "bg-bk-soft text-bk-muted")
                      }
                    >
                      {done ? "✓" : active ? "…" : ""}
                    </span>
                    <span className={done || active ? "font-medium text-bk-ink" : "text-bk-muted"}>{label}</span>
                    <span className="ml-auto text-sm text-bk-muted">{done ? t.ok : active ? t.running : t.waiting}</span>
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {phase === "done" && (
          <section aria-live="polite" className="flex flex-col gap-5 rounded-[20px] border border-bk-line bg-white p-7">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-bk-save text-white">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              </span>
              <span className="font-display text-2xl font-semibold">{t.doneTitle}</span>
            </div>
            <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
              {t.found.map((label, i) => (
                <div key={label} className="flex flex-col gap-1 rounded-[14px] bg-bk-paper px-4 py-3.5">
                  <dt className="text-sm text-bk-muted">{label}</dt>
                  <dd className="m-0 text-xl font-semibold tabular-nums">{found[i]}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={reset} className="min-h-11 px-3 text-[15px] text-bk-sub underline">
                {t.again}
              </button>
              <Link href="/bill/" className={primaryButton}>
                {t.toBill}
                <Arrow />
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
