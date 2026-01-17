import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bill } from "@/lib/schema"
import { formatEur } from "@/lib/format"

interface BaselineRecapProps {
  bill: Bill
}

export function BaselineRecap({ bill }: BaselineRecapProps) {
  const { costs } = bill

  // Get variable heating amount
  const heatingVariable =
    costs.heating.annualEurVariable ??
    (costs.heating.annualEurTotal *
      (costs.heating.variableShare ?? 0.6))

  const heatingFixed =
    costs.heating.annualEurFixed ??
    (costs.heating.annualEurTotal * (1 - (costs.heating.variableShare ?? 0.6)))

  const warmWaterTotal = costs.warmWater?.annualEurTotal ?? 0
  const coldWaterTotal = costs.coldWater?.annualEurTotal ?? 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ausgangslage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium">Heizung (variabel):</p>
          <p className="text-lg font-semibold tabular-nums">
            {formatEur(heatingVariable)} / Jahr
          </p>
        </div>
        {warmWaterTotal > 0 && (
          <div className="space-y-1">
            <p className="text-sm font-medium">Warmwasser:</p>
            <p className="text-lg font-semibold tabular-nums">
              {formatEur(warmWaterTotal)} / Jahr
            </p>
          </div>
        )}
        {coldWaterTotal > 0 && (
          <div className="space-y-1">
            <p className="text-sm font-medium">Kaltwasser:</p>
            <p className="text-lg font-semibold tabular-nums">
              {formatEur(coldWaterTotal)} / Jahr
            </p>
          </div>
        )}
        <div className="space-y-1 pt-2 border-t">
          <p className="text-sm font-medium text-muted-foreground">
            Fixer Anteil bleibt konstant:
          </p>
          <p className="text-lg font-semibold tabular-nums">
            {formatEur(heatingFixed)} / Jahr
          </p>
          <p className="text-xs text-muted-foreground">
            Dieser Anteil wird nach Fläche verteilt und ändert sich nicht durch
            Verhalten.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
