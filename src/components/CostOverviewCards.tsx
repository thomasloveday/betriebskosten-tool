import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bill, CostStatement } from "@/lib/schema"
import { formatEur, formatMonthEur, formatPercent } from "@/lib/format"
import { Badge } from "@/components/ui/badge"

interface CostOverviewCardsProps {
  bill: Bill
  costStatement?: CostStatement | null
  viewMode?: "yearly" | "monthly"
}

interface CostRow {
  category: string
  annualEur: number
  monthlyEur: number
  percentage: number
  influenceType: "beeinflussbar" | "teilweise" | "fix"
  description: string
}

const influenceColors = {
  beeinflussbar: "bg-green-500",
  teilweise: "bg-yellow-500",
  fix: "bg-gray-400",
}

const influenceLabels = {
  beeinflussbar: "Beeinflussbar",
  teilweise: "Teilweise beeinflussbar",
  fix: "Fix / kaum beeinflussbar",
}

const categoryDescriptions: Record<string, string> = {
  "Heizung & Warmwasser": "Größter Kostenpunkt bei Betriebskosten, teilweise beeinflussbar",
  Heizung: "Größter Kostenpunkt bei Betriebskosten",
  Kaltwasser: "Niedrig, aber durch sparsames Nutzen reduzierbar",
  Wasser: "Durch sparsames Nutzen reduzierbar",
  "Sonstige Betriebskosten": "Meist fix, kaum beeinflussbar",
}

export function CostOverviewCards({ bill, costStatement, viewMode = "yearly" }: CostOverviewCardsProps) {
  const { costs, attachments } = bill
  const total = costs.totalAnnualEur

  if (total === 0 || total === null || total === undefined || isNaN(total)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Kostenübersicht</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Keine Kostendaten verfügbar.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Build rows
  const rows: CostRow[] = []

  // Use category totals if available (combines heating + warm water), otherwise use individual costs
  const heatingCategory = costStatement?.categoryTotals?.find((c) => c.category === "HEIZKOSTEN")
  const waterCategory = costStatement?.categoryTotals?.find((c) => c.category === "WASSERKOSTEN")

  // Heizung & Warmwasser (combined from HEIZKOSTEN category)
  if (heatingCategory?.annualCostEur && heatingCategory.annualCostEur > 0) {
    const heatingHasVariable =
      costs.heating.annualEurVariable !== null &&
      costs.heating.annualEurVariable !== undefined &&
      costs.heating.annualEurVariable > 0

    rows.push({
      category: "Heizung & Warmwasser",
      annualEur: heatingCategory.annualCostEur,
      monthlyEur: heatingCategory.annualCostEur / 12,
      percentage: (heatingCategory.annualCostEur / total) * 100,
      influenceType: heatingHasVariable ? "teilweise" : "fix",
      description: categoryDescriptions["Heizung & Warmwasser"] || "",
    })
  } else if (costs.heating.annualEurTotal > 0) {
    // Fallback to individual heating cost if no category total
    const heatingHasVariable =
      costs.heating.annualEurVariable !== null &&
      costs.heating.annualEurVariable !== undefined &&
      costs.heating.annualEurVariable > 0

    rows.push({
      category: "Heizung",
      annualEur: costs.heating.annualEurTotal,
      monthlyEur: costs.heating.annualEurTotal / 12,
      percentage: (costs.heating.annualEurTotal / total) * 100,
      influenceType: heatingHasVariable ? "teilweise" : "fix",
      description: categoryDescriptions["Heizung"] || "",
    })
  }

  // Wasser (from WASSERKOSTEN category, or fallback to cold water)
  if (waterCategory?.annualCostEur && waterCategory.annualCostEur > 0) {
    rows.push({
      category: "Wasser",
      annualEur: waterCategory.annualCostEur,
      monthlyEur: waterCategory.annualCostEur / 12,
      percentage: (waterCategory.annualCostEur / total) * 100,
      influenceType: "beeinflussbar",
      description: categoryDescriptions["Kaltwasser"] || "",
    })
  } else if (costs.coldWater?.annualEurTotal && costs.coldWater.annualEurTotal > 0) {
    // Fallback to individual cold water cost if no category total
    rows.push({
      category: "Kaltwasser",
      annualEur: costs.coldWater.annualEurTotal,
      monthlyEur: costs.coldWater.annualEurTotal / 12,
      percentage: (costs.coldWater.annualEurTotal / total) * 100,
      influenceType: "beeinflussbar",
      description: categoryDescriptions["Kaltwasser"] || "",
    })
  }

  // Other operating costs
  if (
    costs.otherOperatingCostsAnnualEur &&
    costs.otherOperatingCostsAnnualEur > 0
  ) {
    rows.push({
      category: "Sonstige Betriebskosten",
      annualEur: costs.otherOperatingCostsAnnualEur,
      monthlyEur: costs.otherOperatingCostsAnnualEur / 12,
      percentage: (costs.otherOperatingCostsAnnualEur / total) * 100,
      influenceType: "fix",
      description: categoryDescriptions["Sonstige Betriebskosten"] || "",
    })
  }

  // Custom order: Heizung & Warmwasser first, then Wasser, then Sonstige Betriebskosten
  const order: Record<string, number> = {
    "Heizung & Warmwasser": 1,
    "Heizung": 1,
    "Wasser": 2,
    "Kaltwasser": 2,
    "Sonstige Betriebskosten": 3,
  }
  rows.sort((a, b) => {
    const orderA = order[a.category] ?? 999
    const orderB = order[b.category] ?? 999
    if (orderA !== orderB) {
      return orderA - orderB
    }
    // If same order, sort by amount (largest first)
    return b.annualEur - a.annualEur
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kostenübersicht</CardTitle>
        <CardDescription>
          Visualisierung der Kostenanteile und Einflussmöglichkeiten
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((row, index) => {
          const displayAmount = viewMode === "yearly" ? row.annualEur : row.monthlyEur
          const formatAmount = viewMode === "yearly" ? formatEur : formatMonthEur

          return (
            <div key={index} className="space-y-2 p-4 rounded-lg border bg-card">
              {/* Header with category and percentage */}
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-base">{row.category}</h3>
                    <Badge
                      variant={row.influenceType === "beeinflussbar" ? "influenceable" : row.influenceType === "teilweise" ? "partiallyInfluenceable" : "fixed"}
                      className="text-xs"
                    >
                      {influenceLabels[row.influenceType]}
                    </Badge>
                  </div>
                  {row.description && (
                    <p className="text-xs text-muted-foreground">{row.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold tabular-nums">
                    {formatPercent(row.percentage / 100)}
                  </div>
                  <div className="text-xs text-muted-foreground">vom Gesamt</div>
                </div>
              </div>

              {/* Visual bar showing percentage */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {formatAmount(displayAmount)}
                    {viewMode === "yearly" && ` / Jahr`}
                    {viewMode === "monthly" && ` / Monat`}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatPercent(row.percentage / 100)} Anteil
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full ${influenceColors[row.influenceType]} transition-all flex items-center justify-end pr-2`}
                    style={{ width: `${Math.min(row.percentage, 100)}%` }}
                    role="progressbar"
                    aria-valuenow={row.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${row.category}: ${row.percentage.toFixed(1)}%`}
                  >
                    {row.percentage >= 8 && (
                      <span className="text-[10px] font-medium text-white">
                        {formatPercent(row.percentage / 100)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Total summary */}
        <div className="pt-3 mt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Gesamtkosten</span>
            <div className="text-right">
              <span className="text-xl font-bold tabular-nums">
                {viewMode === "yearly" ? formatEur(total) : formatMonthEur(total / 12)}
              </span>
              <p className="text-xs text-muted-foreground">
                {viewMode === "yearly" ? "pro Jahr" : "pro Monat"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
