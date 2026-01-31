"use client"

import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "./PanelCard"
import { cn } from "@/lib/utils"

export interface TopCostRow {
  label: string
  valueEur: number
  percentage: number
  colorClass?: string
  /** Grundkosten (base/fixed) – when set with variableEur, show stacked bar and breakdown text */
  baseEur?: number | null
  /** Verbrauchskosten (variable) – when set with baseEur, show stacked bar and breakdown text */
  variableEur?: number | null
}

interface TopCostsCardProps {
  title?: string
  rows: TopCostRow[]
  formatValue: (eur: number) => string
  maxBarPercentage?: number
}

const DEFAULT_BAR_COLORS = [
  "bg-sky-400",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-slate-400",
]

export function TopCostsCard({
  title = "Größte Kostenblöcke",
  rows,
  formatValue,
  maxBarPercentage = 100,
}: TopCostsCardProps) {
  const maxPct = Math.max(...rows.map((r) => r.percentage), 1)
  /** Bar uses up to this share of the row so the total sits immediately to the right */
  const barSlotPct = 78
  /** Square-root scale: one scale for all rows; largest bar stays longest, smaller costs get relatively longer bars so Heizung/Warmwasser/Kaltwasser differences stay readable */
  const barWidthPctFromShare = (pct: number) => 100 * Math.sqrt(pct / maxPct)

  return (
    <PanelCard>
      <PanelCardHeader>
        <PanelCardTitle>{title}</PanelCardTitle>
      </PanelCardHeader>
      <PanelCardContent>
        <ul className="space-y-4" role="list">
          {rows.map((row, i) => {
            const hasBreakdown =
              row.baseEur != null &&
              row.variableEur != null &&
              row.valueEur > 0 &&
              (row.baseEur > 0 || row.variableEur > 0)
            const basePct = hasBreakdown
              ? (row.baseEur! / row.valueEur) * 100
              : 0
            const variablePct = hasBreakdown
              ? (row.variableEur! / row.valueEur) * 100
              : 100
            const barColorClass =
              row.colorClass ?? DEFAULT_BAR_COLORS[i % DEFAULT_BAR_COLORS.length]
            const barWidthPct = Math.min(barWidthPctFromShare(row.percentage), 100)
            const isHeizungWarmwasserKaltwasser = i < 3
            const showValueInBar = row.valueEur > 0
            const valueText = formatValue(row.valueEur)
            const grundText = hasBreakdown && row.baseEur! > 0 ? formatValue(row.baseEur!) : null
            const verbrauchText = hasBreakdown && row.variableEur! > 0 ? formatValue(row.variableEur!) : null
            const showGrundInBar = grundText != null && basePct >= 12
            const showVerbrauchInBar = verbrauchText != null && variablePct >= 12
            const barContainerWidthPct = Math.max(18, (barSlotPct * barWidthPct) / 100)

            return (
              <li key={row.label} className="space-y-2">
                <div className="text-sm text-neutral-600">{row.label}</div>
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className="flex h-7 min-w-[160px] shrink-0 overflow-hidden rounded-full"
                    style={{
                      width: `${barContainerWidthPct}%`,
                    }}
                    role="progressbar"
                    aria-valuenow={row.percentage}
                    aria-valuemin={0}
                    aria-valuemax={maxBarPercentage}
                  >
                    <div
                      className={cn(
                        "flex h-full w-full min-w-0 overflow-hidden rounded-full",
                        !isHeizungWarmwasserKaltwasser && "bg-neutral-100"
                      )}
                    >
                      {hasBreakdown ? (
                        <>
                          {basePct > 0 && (
                            <div
                              className={cn(
                                "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden bg-neutral-300 transition-all duration-200 ease-out",
                                variablePct > 0 ? "rounded-l-full" : "rounded-full"
                              )}
                              style={{
                                width: `${basePct}%`,
                                minWidth: showGrundInBar ? "4.25rem" : undefined,
                              }}
                              title={grundText ?? undefined}
                            >
                              {showGrundInBar && (
                                <span className="whitespace-nowrap px-1.5 text-[11px] font-medium tabular-nums text-neutral-700">
                                  {grundText}
                                </span>
                              )}
                            </div>
                          )}
                          {variablePct > 0 && (
                            <div
                              className={cn(
                                "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden transition-all duration-200 ease-out text-white",
                                basePct > 0 ? "rounded-r-full" : "rounded-full",
                                barColorClass
                              )}
                              style={{
                                width: `${variablePct}%`,
                                minWidth: showVerbrauchInBar ? "4.25rem" : undefined,
                              }}
                              title={verbrauchText ?? undefined}
                            >
                              {showVerbrauchInBar && (
                                <span className="whitespace-nowrap px-1.5 text-[11px] font-medium tabular-nums">
                                  {verbrauchText}
                                </span>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <div
                          className={cn(
                            "flex h-full w-full min-w-0 flex-shrink-0 items-center justify-end overflow-hidden rounded-full pr-2 transition-all duration-200 ease-out text-white",
                            barColorClass
                          )}
                        >
                          {showValueInBar && (
                            <span className="truncate text-xs font-medium tabular-nums">
                              {valueText}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {showValueInBar && (
                    <span className="flex-shrink-0 text-sm font-medium tabular-nums text-neutral-900">
                      {valueText}
                    </span>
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
