"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip } from "@/components/ui/tooltip"
import { Info } from "lucide-react"
import { CostAllocation } from "@/lib/schema"
import { formatPercent } from "@/lib/format"

interface CostAllocationDisplayProps {
  costAllocation: CostAllocation
}

const allocationBasisLabels: Record<string, string> = {
  AREA_M2: "Fläche (m²)",
  METER_UNITS: "Einheiten",
  M3: "m³",
}

export function CostAllocationDisplay({ costAllocation }: CostAllocationDisplayProps) {
  if (!costAllocation) {
    return null
  }

  const hasHeating = costAllocation.heating && 
    (costAllocation.heating.baseSharePct !== null || costAllocation.heating.variableSharePct !== null)
  const hasWarmWater = costAllocation.warmWater &&
    (costAllocation.warmWater.baseSharePct !== null || costAllocation.warmWater.variableSharePct !== null)
  const hasVentilationHeat = costAllocation.ventilationHeat &&
    (costAllocation.ventilationHeat.baseSharePct !== null || costAllocation.ventilationHeat.variableSharePct !== null)

  if (!hasHeating && !hasWarmWater && !hasVentilationHeat) {
    return null
  }

  const formatAllocationBasis = (basis: string | null) => {
    if (!basis) return ""
    return allocationBasisLabels[basis] || basis
  }

  const renderAllocationRow = (
    label: string,
    baseSharePct: number | null,
    variableSharePct: number | null,
    baseAllocation: string | null,
    variableAllocation: string | null
  ) => {
    const baseLabel = baseAllocation ? ` (${formatAllocationBasis(baseAllocation)})` : ""
    const variableLabel = variableAllocation ? ` (${formatAllocationBasis(variableAllocation)})` : ""
    const hasVariable = variableSharePct !== null && variableSharePct > 0

    return (
      <div className="flex items-start justify-between py-2 border-b last:border-0">
        <span className="font-medium text-sm">{label}</span>
        <div className="text-right text-sm">
          {baseSharePct !== null && baseSharePct > 0 && (
            <div className="tabular-nums">
              {formatPercent(baseSharePct / 100)} Grundkosten{baseLabel}
            </div>
          )}
          {hasVariable && (
            <div className="tabular-nums text-muted-foreground">
              + {formatPercent(variableSharePct! / 100)} Verbrauch{variableLabel}
            </div>
          )}
          {!hasVariable && baseSharePct === 100 && (
            <div className="text-xs text-muted-foreground mt-1">
              (kein Verbrauchsanteil)
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base">Kostenaufteilung</CardTitle>
          <Tooltip
            content={
              <p className="text-sm">
                Grundkosten = nach Fläche verteilt. Verbrauchskosten = nach gemessenem Verbrauch verteilt.
              </p>
            }
          >
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </Tooltip>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Diese Aufteilung bestimmt, welcher Anteil durch Verhalten beeinflusst werden kann.
        </p>
      </CardHeader>
      <CardContent className="space-y-1">
        {hasHeating && costAllocation.heating && renderAllocationRow(
          "Heizung",
          costAllocation.heating.baseSharePct,
          costAllocation.heating.variableSharePct,
          costAllocation.heating.baseAllocation,
          costAllocation.heating.variableAllocation
        )}
        {hasWarmWater && costAllocation.warmWater && renderAllocationRow(
          "Warmwasser",
          costAllocation.warmWater.baseSharePct,
          costAllocation.warmWater.variableSharePct,
          costAllocation.warmWater.baseAllocation,
          costAllocation.warmWater.variableAllocation
        )}
        {hasVentilationHeat && costAllocation.ventilationHeat && renderAllocationRow(
          "Lüftungswärme",
          costAllocation.ventilationHeat.baseSharePct,
          costAllocation.ventilationHeat.variableSharePct,
          costAllocation.ventilationHeat.baseAllocation,
          costAllocation.ventilationHeat.variableAllocation
        )}
      </CardContent>
    </Card>
  )
}
