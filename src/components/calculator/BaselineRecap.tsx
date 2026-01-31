import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bill } from "@/lib/schema"
import { formatEur, formatPercent } from "@/lib/format"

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

  // Build category segments: Heizung (C9), Warmwasser (C15), Kaltwasser (C23) — same as CostOverviewCards
  const categorySegments: CategorySegment[] = []
  const heizungEur = costs.heating.annualEurTotal ?? 0
  const warmwasserEur = costs.warmWater?.annualEurTotal ?? 0
  const kaltwasserEur = costs.coldWater?.annualEurTotal ?? 0

  if (heizungEur > 0) {
    categorySegments.push({
      label: "Heizung",
      annualEur: heizungEur,
      color: "bg-amber-500",
    })
  }

  if (warmwasserEur > 0) {
    categorySegments.push({
      label: "Warmwasser",
      annualEur: warmwasserEur,
      color: "bg-blue-500",
    })
  }

  if (kaltwasserEur > 0) {
    categorySegments.push({
      label: "Kaltwasser",
      annualEur: kaltwasserEur,
      color: "bg-green-500",
    })
  }

  const otherEur = costs.otherOperatingCostsAnnualEur ?? 0
  if (otherEur > 0) {
    categorySegments.push({
      label: "Sonstige Betriebskosten",
      annualEur: otherEur,
      color: "bg-gray-400",
    })
  }

  const hasHeatingSplit = heatingTotal > 0 && (heatingVariable > 0 || heatingFixed > 0)
  const hasCategoryBar = categorySegments.length > 0 && totalAnnual > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ausgangslage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Heizung: Variabel vs. Fix — same split as Abrechnung (SplitBar style) */}
        {hasHeatingSplit && varPercent !== null && fixedPercent !== null && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Heizung: Variabel vs. Fix</h3>
            <p className="text-xs text-muted-foreground">
              Aufteilung der Heizkosten in verbrauchsabhängigen und festen Anteil
            </p>
            <div className="flex h-12 w-full overflow-hidden rounded-md border">
              {varPercent > 0 && (
                <div
                  className="flex items-center justify-center bg-green-500 text-white transition-all"
                  style={{ width: `${varPercent}%` }}
                >
                  {varPercent >= 15 && (
                    <span className="text-xs font-medium">Variabel</span>
                  )}
                </div>
              )}
              {fixedPercent > 0 && (
                <div
                  className="flex items-center justify-center bg-gray-400 text-white transition-all"
                  style={{ width: `${fixedPercent}%` }}
                >
                  {fixedPercent >= 15 && (
                    <span className="text-xs font-medium">Fix</span>
                  )}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-green-500" />
                  <span className="font-medium">Variabel</span>
                </div>
                <p className="tabular-nums text-muted-foreground">
                  {formatEur(heatingVariable)} / Jahr
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(varPercent)}%
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-gray-400" />
                  <span className="font-medium">Fix</span>
                </div>
                <p className="tabular-nums text-muted-foreground">
                  {formatEur(heatingFixed)} / Jahr
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(fixedPercent)}%
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Ein Teil wird nach Verbrauch verteilt, ein Teil nach Fläche. Sparen wirkt nur auf den Verbrauchsanteil.
            </p>
          </div>
        )}

        {/* Kostenübersicht — same categories as Abrechnung (CostOverviewCards) */}
        {hasCategoryBar ? (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Kostenübersicht</h3>
            <div className="h-12 w-full overflow-hidden rounded-md border flex">
              {categorySegments.map((seg, idx) => {
                const pct = (seg.annualEur / totalAnnual) * 100
                return (
                  <div
                    key={idx}
                    className={`${seg.color} flex items-center justify-center text-white transition-all min-w-0`}
                    style={{ width: `${pct}%` }}
                    title={`${seg.label}: ${formatEur(seg.annualEur)}`}
                  >
                    {pct >= 12 && (
                      <span className="text-xs font-medium truncate px-1">
                        {Math.round(pct)}%
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 md:grid-cols-4">
              {categorySegments.map((seg, idx) => {
                const pct = (seg.annualEur / totalAnnual) * 100
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 shrink-0 rounded ${seg.color}`} />
                      <span className="font-medium">{seg.label}</span>
                    </div>
                    <p className="tabular-nums text-muted-foreground">
                      {formatEur(seg.annualEur)} / Jahr
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatPercent(pct / 100)} vom Gesamt
                    </p>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Gesamt: {formatEur(totalAnnual)} / Jahr
            </p>
          </div>
        ) : (
          !hasHeatingSplit && (
            <p className="text-sm text-muted-foreground">
              Keine Kostendaten verfügbar. Bitte Abrechnung prüfen.
            </p>
          )
        )}
      </CardContent>
    </Card>
  )
}
