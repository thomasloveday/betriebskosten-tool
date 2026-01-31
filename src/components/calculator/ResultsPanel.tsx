"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TotalSavings } from "@/lib/calc/types"
import { Bill } from "@/lib/schema"
import type { ScenarioAOutputs } from "@/lib/calculator/scenarioA.types"
import { formatEur, formatMonthEur, formatM3 } from "@/lib/format"

interface ResultsPanelProps {
  savings: TotalSavings & { scenarioA?: ScenarioAOutputs | null }
  bill: Bill
  onShowAssumptions: () => void
  onReset: () => void
}

export function ResultsPanel({
  savings,
  bill,
  onShowAssumptions,
  onReset,
}: ResultsPanelProps) {
  const heatingFixed =
    bill.costs.heating.annualEurFixed ??
    (bill.costs.heating.annualEurTotal *
      (1 - (bill.costs.heating.variableShare ?? 0.6)))

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Ergebnis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            Geschätzte Ersparnis:
          </p>
          <p className="text-3xl font-bold tabular-nums">
            {formatEur(savings.annualEur)} / Jahr
          </p>
          <p className="text-lg text-muted-foreground tabular-nums">
            ≈ {formatMonthEur(savings.monthlyEur)} / Monat
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <div className="flex justify-between text-sm">
            <span>Warmwasser:</span>
            <span className="font-medium tabular-nums">
              {formatEur(savings.breakdown.warmWater.annualEur)}
            </span>
          </div>
          {savings.scenarioA?.warmWaterM3Saving != null && (
            <div className="flex justify-between text-xs text-muted-foreground pl-2">
              <span>Ersparnis:</span>
              <span className="tabular-nums">
                {formatM3(savings.scenarioA.warmWaterM3Saving)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span>Kaltwasser:</span>
            <span className="font-medium tabular-nums">
              {formatEur(savings.breakdown.coldWater.annualEur)}
            </span>
          </div>
          {savings.scenarioA?.coldWaterM3Saving != null && (
            <div className="flex justify-between text-xs text-muted-foreground pl-2">
              <span>Ersparnis:</span>
              <span className="tabular-nums">
                {formatM3(savings.scenarioA.coldWaterM3Saving)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span>Heizung (variabel):</span>
            <span className="font-medium tabular-nums">
              {formatEur(savings.breakdown.heating.annualEur)}
            </span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t text-muted-foreground">
            <span>Unverändert (fix):</span>
            <span className="font-medium tabular-nums">
              {formatEur(heatingFixed)}
            </span>
          </div>
        </div>

        <Card className="bg-muted">
          <CardContent className="p-4">
            <h4 className="text-sm font-semibold mb-2">Warum nicht mehr?</h4>
            <p className="text-xs text-muted-foreground">
              Ein Teil der Kosten wird unabhängig vom Verbrauch verteilt (z.B.
              nach Fläche). Diese Kosten ändern sich nicht durch Verhalten.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-2 pt-2">
          <Button variant="outline" onClick={onReset}>
            Zurücksetzen
          </Button>
          <Button variant="ghost" onClick={onShowAssumptions}>
            Annahmen anzeigen
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
