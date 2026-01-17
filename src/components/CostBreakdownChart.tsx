import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bill } from "@/lib/schema"
import { formatEur, formatMonthEur, formatPercent } from "@/lib/format"

interface CostBreakdownChartProps {
  bill: Bill
  viewMode?: "yearly" | "monthly"
}

interface CostItem {
  name: string
  amount: number
  percentage: number
  color: string
}

export function CostBreakdownChart({ bill, viewMode = "yearly" }: CostBreakdownChartProps) {
  const { costs } = bill
  const totalAnnual = costs.totalAnnualEur
  const total = viewMode === "monthly" ? (totalAnnual ?? 0) / 12 : totalAnnual

  if (total === 0 || total === null || total === undefined || isNaN(total)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Kostenaufteilung</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Keine Kostendaten verfügbar.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Build cost items array
  const costItems: CostItem[] = []

  // Helper to get display amount (monthly or yearly)
  const getDisplayAmount = (annual: number) => viewMode === "monthly" ? annual / 12 : annual

  // Heating
  if (costs.heating.annualEurTotal > 0) {
    const displayAmount = getDisplayAmount(costs.heating.annualEurTotal)
    costItems.push({
      name: "Heizung",
      amount: displayAmount,
      percentage: (costs.heating.annualEurTotal / (totalAnnual ?? 1)) * 100,
      color: "bg-blue-500",
    })
  }

  // Warm water
  if (costs.warmWater?.annualEurTotal && costs.warmWater.annualEurTotal > 0) {
    const displayAmount = getDisplayAmount(costs.warmWater.annualEurTotal)
    costItems.push({
      name: "Warmwasser",
      amount: displayAmount,
      percentage: (costs.warmWater.annualEurTotal / (totalAnnual ?? 1)) * 100,
      color: "bg-orange-500",
    })
  }

  // Cold water
  if (costs.coldWater?.annualEurTotal && costs.coldWater.annualEurTotal > 0) {
    const displayAmount = getDisplayAmount(costs.coldWater.annualEurTotal)
    costItems.push({
      name: "Kaltwasser",
      amount: displayAmount,
      percentage: (costs.coldWater.annualEurTotal / (totalAnnual ?? 1)) * 100,
      color: "bg-cyan-500",
    })
  }

  // Other operating costs
  if (
    costs.otherOperatingCostsAnnualEur &&
    costs.otherOperatingCostsAnnualEur > 0
  ) {
    const displayAmount = getDisplayAmount(costs.otherOperatingCostsAnnualEur)
    costItems.push({
      name: "Sonstige Betriebskosten",
      amount: displayAmount,
      percentage: (costs.otherOperatingCostsAnnualEur / (totalAnnual ?? 1)) * 100,
      color: "bg-gray-400",
    })
  }

  // Sort by amount (largest first)
  costItems.sort((a, b) => b.amount - a.amount)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kostenverteilung</CardTitle>
        <CardDescription>
          Wie sich Ihre Betriebskosten auf die Kategorien verteilen
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Visual ring-style chart using stacked bars */}
        <div className="space-y-4">
          {costItems.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-4 w-4 rounded-sm ${item.color} shadow-sm`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.percentage.toFixed(1)}% der Gesamtkosten
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold tabular-nums">
                    {viewMode === "monthly" ? formatMonthEur(item.amount) : formatEur(item.amount)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {viewMode === "monthly" ? "pro Monat" : "pro Jahr"}
                  </div>
                </div>
              </div>
              {/* Enhanced bar with percentage indicator */}
              <div className="relative h-6 w-full rounded-lg bg-secondary overflow-hidden">
                <div
                  className={`h-full ${item.color} transition-all flex items-center ${
                    item.percentage >= 15 ? "justify-between px-2" : "justify-end pr-2"
                  }`}
                  style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  role="progressbar"
                  aria-valuenow={item.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.name}: ${item.percentage.toFixed(1)}%`}
                >
                  {item.percentage >= 15 && (
                    <span className="text-xs font-medium text-white">
                      {formatPercent(item.percentage / 100)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-lg bg-muted p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm">Gesamtkosten</span>
            <span className="text-lg font-bold tabular-nums">
              {viewMode === "monthly" ? formatMonthEur(total) : formatEur(total)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
