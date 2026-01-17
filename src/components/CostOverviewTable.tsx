import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bill } from "@/lib/schema"
import { formatEur, formatMonthEur, formatPercent } from "@/lib/format"

interface CostOverviewTableProps {
  bill: Bill
  viewMode?: "yearly" | "monthly"
}

interface CostRow {
  category: string
  annualEur: number
  monthlyEur: number
  percentage: number
  influenceType: "beeinflussbar" | "teilweise" | "fix"
}

export function CostOverviewTable({ bill, viewMode = "yearly" }: CostOverviewTableProps) {
  const { costs } = bill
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

  // Heating
  if (costs.heating.annualEurTotal > 0) {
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
    })
  }

  // Warm water
  if (costs.warmWater?.annualEurTotal && costs.warmWater.annualEurTotal > 0) {
    rows.push({
      category: "Warmwasser",
      annualEur: costs.warmWater.annualEurTotal,
      monthlyEur: costs.warmWater.annualEurTotal / 12,
      percentage: (costs.warmWater.annualEurTotal / total) * 100,
      influenceType: "beeinflussbar",
    })
  }

  // Cold water
  if (costs.coldWater?.annualEurTotal && costs.coldWater.annualEurTotal > 0) {
    rows.push({
      category: "Kaltwasser",
      annualEur: costs.coldWater.annualEurTotal,
      monthlyEur: costs.coldWater.annualEurTotal / 12,
      percentage: (costs.coldWater.annualEurTotal / total) * 100,
      influenceType: "beeinflussbar",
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
    })
  }

  // Sort by amount (largest first)
  rows.sort((a, b) => b.annualEur - a.annualEur)

  const influenceLabels = {
    beeinflussbar: "Beeinflussbar",
    teilweise: "Teilweise beeinflussbar",
    fix: "Fix / kaum beeinflussbar",
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kostenübersicht</CardTitle>
        <CardDescription>
          Alle Betriebskosten auf einen Blick mit Anteilen und Einflussmöglichkeiten
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2 font-semibold">Kategorie</th>
                <th className="text-right py-3 px-2 font-semibold tabular-nums">
                  {viewMode === "yearly" ? "Pro Jahr" : "Pro Monat"}
                </th>
                <th className="text-right py-3 px-2 font-semibold tabular-nums text-muted-foreground">
                  {viewMode === "yearly" ? "Pro Monat" : "Pro Jahr"}
                </th>
                <th className="text-right py-3 px-2 font-semibold tabular-nums">
                  Anteil
                </th>
                <th className="text-left py-3 px-2 font-semibold">Einfluss</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-b last:border-0">
                  <td className="py-3 px-2 font-medium">{row.category}</td>
                  <td className="text-right py-3 px-2 tabular-nums">
                    {viewMode === "yearly" ? formatEur(row.annualEur) : formatMonthEur(row.monthlyEur)}
                  </td>
                  <td className="text-right py-3 px-2 tabular-nums text-muted-foreground">
                    {viewMode === "yearly" ? formatMonthEur(row.monthlyEur) : formatEur(row.annualEur)}
                  </td>
                  <td className="text-right py-3 px-2 tabular-nums text-muted-foreground">
                    {formatPercent(row.percentage / 100)}
                  </td>
                  <td className="py-3 px-2 text-muted-foreground text-xs">
                    {influenceLabels[row.influenceType]}
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 font-semibold">
                <td className="py-3 px-2">Gesamt</td>
                <td className="text-right py-3 px-2 tabular-nums">
                  {viewMode === "yearly" ? formatEur(total) : formatMonthEur(total / 12)}
                </td>
                <td className="text-right py-3 px-2 tabular-nums text-muted-foreground">
                  {viewMode === "yearly" ? formatMonthEur(total / 12) : formatEur(total)}
                </td>
                <td className="text-right py-3 px-2 tabular-nums">
                  {formatPercent(1)}
                </td>
                <td className="py-3 px-2">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
