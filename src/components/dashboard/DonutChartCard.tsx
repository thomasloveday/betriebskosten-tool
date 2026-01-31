"use client"

import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "./PanelCard"
import { formatEur, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export interface DonutSegment {
  label: string
  valueEur: number
  percentage: number
  color: string // Tailwind class for stroke, e.g. "stroke-sky-400"
}

interface DonutChartCardProps {
  title?: string
  totalLabel: string
  totalEur: number | null | undefined
  segments: DonutSegment[]
  viewMode: "yearly" | "monthly"
  formatValue: (eur: number) => string
}

const DEFAULT_COLORS = [
  "stroke-sky-400",
  "stroke-amber-400",
  "stroke-emerald-400",
  "stroke-slate-400",
  "stroke-rose-300",
]

/** Map stroke class to bg class for legend swatch (e.g. stroke-amber-400 → bg-amber-400) */
function strokeToBg(strokeClass: string): string {
  if (strokeClass.startsWith("stroke-")) {
    return strokeClass.replace("stroke-", "bg-")
  }
  return "bg-neutral-400"
}

/** Order clockwise from 12 o'clock: Heizung, Warmwasser, Kaltwasser, Sonstige Betriebskosten. */
const DISPLAY_ORDER = ["Heizung", "Warmwasser", "Kaltwasser", "Sonstige Betriebskosten"]

function sortSegmentsForDisplay<T extends { label: string }>(segments: T[]): T[] {
  return [...segments].sort((a, b) => {
    const ia = DISPLAY_ORDER.indexOf(a.label)
    const ib = DISPLAY_ORDER.indexOf(b.label)
    if (ia === -1 && ib === -1) return 0
    if (ia === -1) return 1
    if (ib === -1) return -1
    return ia - ib
  })
}

export function DonutChartCard({
  title = "Kostenverteilung",
  totalLabel,
  totalEur,
  segments,
  viewMode,
  formatValue,
}: DonutChartCardProps) {
  const total = totalEur ?? 0
  const displayTotal = total > 0 ? formatValue(total) : "–"
  const size = 180
  const strokeWidth = 28
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  const positiveSegments = segments.filter((s) => s.valueEur > 0 && s.percentage > 0)
  const segmentsForDrawing = sortSegmentsForDisplay(positiveSegments)
  let offset = 0
  const segmentPaths = segmentsForDrawing.map((seg, i) => {
    const segmentLength = (seg.percentage / 100) * circumference
    const dashArray = `${segmentLength} ${circumference - segmentLength}`
    const dashOffset = -offset
    offset += segmentLength
    const colorClass = seg.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length]
    return { ...seg, dashArray, dashOffset, colorClass }
  })

  return (
    <PanelCard>
      <PanelCardHeader>
        <PanelCardTitle>{title}</PanelCardTitle>
      </PanelCardHeader>
      <PanelCardContent className="pt-2">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="relative flex-shrink-0" aria-hidden>
            <svg width={size} height={size} className="rotate-[-90deg]" viewBox={`0 0 ${size} ${size}`}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-neutral-100"
              />
              {segmentPaths.map((seg, i) => (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                  className={seg.colorClass}
                  style={{ transition: "stroke-dasharray 200ms ease-out" }}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold tabular-nums text-neutral-900">
                {displayTotal}
              </span>
              <span className="text-xs text-neutral-500">{totalLabel}</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-neutral-400">
              Legende
            </p>
            <ul className="space-y-3" role="list">
              {segments.map((seg, i) => {
                const colorClass = seg.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length]
                const swatchClass = strokeToBg(colorClass)
                return (
                  <li
                    key={seg.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn("h-3 w-3 flex-shrink-0 rounded-full", swatchClass)}
                        aria-hidden
                      />
                      <span className="text-neutral-600 truncate">{seg.label}</span>
                    </span>
                    <div className="flex flex-shrink-0 items-center gap-3 tabular-nums">
                      <span className="font-medium text-neutral-900">
                        {seg.valueEur > 0 ? formatValue(seg.valueEur) : "–"}
                      </span>
                      <span className="w-10 text-right text-neutral-400">
                        {seg.percentage > 0 ? formatPercent(seg.percentage / 100) : "–"}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </PanelCardContent>
    </PanelCard>
  )
}
