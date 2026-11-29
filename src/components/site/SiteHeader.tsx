"use client"

import Link from "next/link"
import { useCopy, useLang } from "@/lib/i18n/LangProvider"

const copy = {
  de: { brand: "Betriebskosten", steps: ["Hochladen", "Abrechnung", "Rechner"], stepsLabel: "Schritte", langLabel: "Sprache" },
  en: { brand: "Utility costs", steps: ["Upload", "Statement", "Calculator"], stepsLabel: "Steps", langLabel: "Language" },
}

const STEP_HREFS = ["/upload/", "/bill/", "/calculator/"]

/**
 * Site header. Pass `step` (0 to 2) on the three flow pages to show the steps;
 * steps after the current one are not links yet, so there is one way through the demo.
 * On phones the steps take their own full-width row under the brand and language switch.
 */
export function SiteHeader({ step }: { step?: 0 | 1 | 2 }) {
  const t = useCopy(copy)
  const { lang, setLang } = useLang()

  return (
    <header className="border-b border-bk-line bg-white">
      <div className="mx-auto flex min-h-16 max-w-[1120px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-2.5">
        <Link href="/" className="font-display text-[19px] font-semibold text-bk-ink no-underline">
          {t.brand}
        </Link>
        <span className="inline-flex items-center rounded-full border border-bk-ink bg-white px-2.5 py-1 text-[13px] font-semibold">
          Demo
        </span>
        <div className="contents sm:ml-auto sm:flex sm:flex-wrap sm:items-center sm:gap-2">
          {step !== undefined && (
            <nav aria-label={t.stepsLabel} className="order-3 flex min-w-0 basis-full gap-1 sm:order-none sm:basis-auto">
              {t.steps.map((label, i) => {
                const current = i === step
                const later = i > step
                const cls =
                  "inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-[5px] whitespace-nowrap rounded-[10px] px-1 text-sm no-underline sm:min-h-11 sm:flex-none sm:justify-start sm:gap-2 sm:pl-2 sm:pr-3 sm:text-[15px] " +
                  (current ? "bg-bk-ink font-semibold text-white" : later ? "font-medium text-bk-faint" : "font-medium text-bk-body hover:bg-bk-soft")
                const num = (
                  <span
                    className={
                      "inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-xs font-bold " +
                      (current ? "bg-white text-bk-ink" : "bg-bk-line text-bk-body")
                    }
                  >
                    {i + 1}
                  </span>
                )
                return later ? (
                  <span key={label} aria-disabled="true" className={cls}>
                    {num}
                    {label}
                  </span>
                ) : (
                  <Link key={label} href={STEP_HREFS[i]} aria-current={current ? "step" : undefined} className={cls}>
                    {num}
                    {label}
                  </Link>
                )
              })}
            </nav>
          )}
          <div
            role="group"
            aria-label={t.langLabel}
            className="ml-auto inline-flex gap-0.5 rounded-xl border border-bk-line bg-white p-[3px] sm:ml-0"
          >
            {(["de", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={
                  "min-h-10 min-w-[46px] rounded-[9px] px-2.5 text-sm font-semibold " +
                  (lang === l ? "bg-bk-ink text-white" : "bg-transparent text-bk-body hover:bg-bk-soft")
                }
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
