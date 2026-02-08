import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "@/components/dashboard/PanelCard"
import { Bill } from "@/lib/schema"
import { formatEur, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

interface BaselineRecapProps {
  bill: Bill
}

interface CategorySegment {
  label: string
  annualEur: number
  color: string
}

export function BaselineRecap({ bill }: BaselineRecapProps) {
  const { costs } = bill
  const totalAnnual = costs.totalAnnualEur ?? 0

  // Heizung split (same as Abrechnung: Variabel | Fix)
  const heatingVariable =
    costs.heating.annualEurVariable ??
    (costs.heating.annualEurTotal * (costs.heating.variableShare ?? 0.6))
  const heatingFixed =
    costs.heating.annualEurFixed ??
    (costs.heating.annualEurTotal * (1 - (costs.heating.variableShare ?? 0.6)))
  const heatingTotal = costs.heating.annualEurTotal ?? 0
  const varPercent =
    heatingTotal > 0 ? (heatingVariable / heatingTotal) * 100 : null
  const fixedPercent =
    heatingTotal > 0 ? (heatingFixed / heatingTotal) * 100 : null

  // Build category segments matching Abrechnung colors
  const categorySegments: CategorySegment[] = []
  const heizungEur = costs.heating.annualEurTotal ?? 0
  const warmwasserEur = costs.warmWater?.annualEurTotal ?? 0
  const kaltwasserEur = costs.coldWater?.annualEurTotal ?? 0

  if (heizungEur > 0) {
    categorySegments.push({ label: "Heizung", annualEur: heizungEur, color: "bg-amber-400" })
  }
  if (warmwasserEur > 0) {
    categorySegments.push({ label: "Warmwasser", annualEur: warmwasserEur, color: "bg-orange-400" })
  }
  if (kaltwasserEur > 0) {
    categorySegments.push({ label: "Kaltwasser", annualEur: kaltwasserEur, color: "bg-sky-400" })
  }
  const otherEur = costs.otherOperatingCostsAnnualEur ?? 0
  if (otherEur > 0) {
    categorySegments.push({ label: "Sonstige Betriebskosten", annualEur: otherEur, color: "bg-slate-400" })
  }

  const hasHeatingSplit = heatingTotal > 0 && (heatingVariable > 0 || heatingFixed > 0)
  const hasCategoryBar = categorySegments.length > 0 && totalAnnual > 0
  const maxSegmentEur = Math.max(...categorySegments.map((s) => s.annualEur), 1)

  return (
    <PanelCard>
      <PanelCardHeader>
        <PanelCardTitle>Ausgangslage</PanelCardTitle>
      </PanelCardHeader>
      <PanelCardContent>
        <div className="space-y-6">
          {/* Heizung: Variabel vs. Fix — matching VariabelVsFixCard style */}
          {hasHeatingSplit && varPercent !== null && fixedPercent !== null && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-neutral-700">Heizung: Variabel vs. Fix</p>
              <div
                className="flex h-6 w-full min-w-0 overflow-hidden rounded-full"
                role="progressbar"
                aria-valuenow={varPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                {fixedPercent > 0 && (
                  <div
                    className={cn(
                      "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden bg-neutral-300 transition-all duration-200 ease-out",
                      varPercent > 0 ? "rounded-l-full" : "rounded-full"
                    )}
                    style={{ width: `${fixedPercent}%` }}
                    title="Grundkosten"
                  >
                    {fixedPercent >= 18 && (
                      <span className="truncate px-1.5 text-xs font-medium tabular-nums text-neutral-700">
                        {Math.round(fixedPercent)}% Grund
                      </span>
                    )}
                  </div>
                )}
                {varPercent > 0 && (
                  <div
                    className={cn(
                      "flex h-full min-w-0 flex-shrink-0 items-center justify-center overflow-hidden bg-amber-400 text-white transition-all duration-200 ease-out",
                      fixedPercent > 0 ? "rounded-r-full" : "rounded-full"
                    )}
                    style={{ width: `${varPercent}%` }}
                    title="Verbrauchskosten"
                  >
                    {varPercent >= 18 && (
                      <span className="truncate px-1.5 text-xs font-medium tabular-nums">
                        {Math.round(varPercent)}% Verbrauch
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 shrink-0 rounded-full bg-neutral-300" />
                    <span className="font-medium text-neutral-700">Grundkosten</span>
                  </div>
                  <p className="tabular-nums text-neutral-500 text-xs">
                    {formatEur(heatingFixed)} / Jahr
                  </p>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 shrink-0 rounded-full bg-amber-400" />
                    <span className="font-medium text-neutral-700">Verbrauch</span>
                  </div>
                  <p className="tabular-nums text-neutral-500 text-xs">
                    {formatEur(heatingVariable)} / Jahr
                  </p>
                </div>
              </div>
              <p className="text-xs text-neutral-500">
                Ein Teil wird nach Verbrauch verteilt, ein Teil nach Fläche. Sparen wirkt nur auf den Verbrauchsanteil.
              </p>
            </div>
          )}

          {/* Kostenübersicht — horizontal bars matching TopCostsCard style */}
          {hasCategoryBar ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-neutral-700">Kostenübersicht</p>
              <ul className="space-y-3" role="list">
                {categorySegments.map((seg) => {
                  const pct = (seg.annualEur / totalAnnual) * 100
                  const barWidth = (seg.annualEur / maxSegmentEur) * 100
                  return (
                    <li key={seg.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-neutral-600">
                          <span className={cn("h-3 w-3 shrink-0 rounded-full", seg.color)} aria-hidden />
                          {seg.label}
                          <span className="text-xs tabular-nums text-neutral-400">
                            {formatPercent(pct / 100)}
                          </span>
                        </span>
                        <span className="font-medium tabular-nums text-neutral-900">
                          {formatEur(seg.annualEur)}
                        </span>
                      </div>
                      <div className="flex h-5 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className={cn("h-full rounded-full transition-all duration-200 ease-out", seg.color)}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
              <p className="text-xs tabular-nums text-neutral-500">
                Gesamt: {formatEur(totalAnnual)} / Jahr
              </p>
            </div>
          ) : (
            !hasHeatingSplit && (
              <p className="text-sm text-neutral-500">
                Keine Kostendaten verfügbar. Bitte Abrechnung prüfen.
              </p>
            )
          )}
        </div>
      </PanelCardContent>
    </PanelCard>
  )
}
