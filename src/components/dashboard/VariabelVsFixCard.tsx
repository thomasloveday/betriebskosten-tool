"use client"

import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "./PanelCard"
import { cn } from "@/lib/utils"

export interface VariabelVsFixRow {
  label: string
  /** 0–100: Grundkosten share */
  basePct: number
  /** 0–100: Verbrauchskosten share */
  variablePct: number
  /** Tailwind bg class for variable segment (e.g. bg-amber-400) */
  colorClass: string
}

interface VariabelVsFixCardProps {
  title?: string
  rows: VariabelVsFixRow[]
}

export function VariabelVsFixCard({
  title = "Variabel vs. Fix",
  rows,
}: VariabelVsFixCardProps) {
  return (
    <PanelCard>
      <PanelCardHeader>
        <PanelCardTitle>{title}</PanelCardTitle>
      </PanelCardHeader>
      <PanelCardContent>
        <ul className="space-y-4" role="list">
          {rows.map((row) => {
            const showGrund = row.basePct >= 18
            const showVerbrauch = row.variablePct >= 18
            const grundText =
              row.basePct > 0 ? `${Math.round(row.basePct)}% Grund` : null
            const verbrauchText =
              row.variablePct > 0 ? `${Math.round(row.variablePct)}% Verbrauch` : null
            return (
              <li key={row.label} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-neutral-700">
                    {row.label}
                  </span>
                </div>
                <div
                  className="flex h-6 w-full min-w-0 overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuenow={row.variablePct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  {row.basePct > 0 && (
                    <div
                      className={cn(
                        "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden bg-neutral-300 transition-all duration-200 ease-out",
                        row.variablePct > 0 ? "rounded-l-full" : "rounded-full"
                      )}
                      style={{ width: `${row.basePct}%` }}
                      title="Grundkosten"
                    >
                      {showGrund && grundText && (
                        <span className="truncate px-1.5 text-xs font-medium tabular-nums text-neutral-700">
                          {grundText}
                        </span>
                      )}
                    </div>
                  )}
                  {row.variablePct > 0 && (
                    <div
                      className={cn(
                        "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden transition-all duration-200 ease-out text-white",
                        row.basePct > 0 ? "rounded-r-full" : "rounded-full",
                        row.colorClass
                      )}
                      style={{ width: `${row.variablePct}%` }}
                      title="Verbrauchskosten"
                    >
                      {showVerbrauch && verbrauchText && (
                        <span className="truncate px-1.5 text-xs font-medium tabular-nums">
                          {verbrauchText}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </PanelCardContent>
    </PanelCard>
  )
}
