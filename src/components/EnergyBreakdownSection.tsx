"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip } from "@/components/ui/tooltip"
import { Info } from "lucide-react"
import { EnergyBreakdown, CostStatement } from "@/lib/schema"
import { formatEur } from "@/lib/format"

interface EnergyBreakdownSectionProps {
  energyBreakdown: EnergyBreakdown
  categoryTotals: CostStatement["categoryTotals"]
  unitAreaM2?: number | null
  viewMode?: "yearly" | "monthly"
}

export function EnergyBreakdownSection({
  energyBreakdown,
  categoryTotals = [],
  unitAreaM2,
  viewMode = "yearly",
}: EnergyBreakdownSectionProps) {
  // Early return if no energy breakdown data
  if (!energyBreakdown || (!energyBreakdown.coldWater && !energyBreakdown.warmWater && !energyBreakdown.heating && !energyBreakdown.ventilationHeat)) {
    return null
  }

  // Helper to format EUR based on view mode
  const formatEurValue = (annualEur: number | null | undefined) => {
    if (annualEur === null || annualEur === undefined) return "—"
    return viewMode === "monthly" ? formatEur(annualEur / 12) : formatEur(annualEur)
  }

  // Find water and heating totals from category totals
  const waterCategory = categoryTotals.find((c) => c.category === "WASSERKOSTEN")
  const heatingCategory = categoryTotals.find((c) => c.category === "HEIZKOSTEN")

  const waterTotal = waterCategory?.annualCostEur ?? null
  const heatingTotal = heatingCategory?.annualCostEur ?? null

  // Check plausibility
  const coldWaterTotal = energyBreakdown.coldWater &&
    energyBreakdown.coldWater.costEur !== null &&
    energyBreakdown.coldWater.costEur !== undefined &&
    energyBreakdown.coldWater.rainWaterEur !== null &&
    energyBreakdown.coldWater.rainWaterEur !== undefined
    ? energyBreakdown.coldWater.costEur + energyBreakdown.coldWater.rainWaterEur
    : null

  const waterPlausible =
    waterTotal !== null &&
    coldWaterTotal !== null &&
    Math.abs(waterTotal - coldWaterTotal) < 1 // Allow 1€ rounding tolerance

  const heatComponentsTotal = energyBreakdown.warmWater &&
    energyBreakdown.heating &&
    energyBreakdown.ventilationHeat &&
    energyBreakdown.warmWater.totalEur !== null &&
    energyBreakdown.warmWater.totalEur !== undefined &&
    energyBreakdown.heating.totalEur !== null &&
    energyBreakdown.heating.totalEur !== undefined &&
    energyBreakdown.ventilationHeat.totalEur !== null &&
    energyBreakdown.ventilationHeat.totalEur !== undefined
    ? energyBreakdown.warmWater.totalEur +
      energyBreakdown.heating.totalEur +
      energyBreakdown.ventilationHeat.totalEur
    : null

  const heatPlausible =
    heatingTotal !== null &&
    heatComponentsTotal !== null &&
    Math.abs(heatingTotal - heatComponentsTotal) < 1 // Allow 1€ rounding tolerance

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold">
          Details zu Wasser und Wärme (aus der Energieabrechnung)
        </h3>
        <Tooltip
          content={
            <p className="text-sm">
              Diese Details stammen aus der Energieabrechnung (KALO) und erklären,
              wie sich die Summen aufteilen.
            </p>
          }
        >
          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
        </Tooltip>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Wasser card */}
        {energyBreakdown.coldWater && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Wasser</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Total */}
              {waterTotal !== null && (
                <div className="pb-2 border-b text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gesamt Wasserkosten:</span>
                    <span className="font-semibold tabular-nums">{formatEurValue(waterTotal)}</span>
                  </div>
                </div>
              )}

              {/* Kaltwasser */}
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Kaltwasser</span>
                  <span className="tabular-nums">
                    {formatEurValue(energyBreakdown.coldWater.costEur)}
                  </span>
                </div>
                <div className="space-y-0.5 pl-3 text-xs text-muted-foreground">
                  {energyBreakdown.coldWater.consumptionM3 !== null &&
                    energyBreakdown.coldWater.consumptionM3 !== undefined && (
                      <div className="flex justify-between">
                        <span>Verbrauch:</span>
                        <span className="tabular-nums">
                          {energyBreakdown.coldWater.consumptionM3.toLocaleString("de-DE", {
                            minimumFractionDigits: 3,
                            maximumFractionDigits: 3,
                          })}{" "}
                          m³
                        </span>
                      </div>
                    )}
                  {energyBreakdown.coldWater.unitPriceEurPerM3 !== null &&
                    energyBreakdown.coldWater.unitPriceEurPerM3 !== undefined && (
                      <div className="flex justify-between">
                        <span>Preis:</span>
                        <span className="tabular-nums">
                          {energyBreakdown.coldWater.unitPriceEurPerM3.toLocaleString("de-DE", {
                            minimumFractionDigits: 3,
                            maximumFractionDigits: 3,
                          })}{" "}
                          €/m³
                        </span>
                      </div>
                    )}
                </div>
              </div>

              {/* Niederschlagswasser */}
              {energyBreakdown.coldWater.rainWaterEur !== null &&
                energyBreakdown.coldWater.rainWaterEur !== undefined &&
                energyBreakdown.coldWater.rainWaterEur > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Niederschlagswasser</span>
                      <span className="tabular-nums">
                        {formatEurValue(energyBreakdown.coldWater.rainWaterEur)}
                      </span>
                    </div>
                    {unitAreaM2 &&
                      energyBreakdown.coldWater.rainWaterRateEurPerM2 !== null &&
                      energyBreakdown.coldWater.rainWaterRateEurPerM2 !== undefined && (
                        <div className="pl-3 text-xs text-muted-foreground">
                          nach Fläche ({formatEur(energyBreakdown.coldWater.rainWaterRateEurPerM2)}{" "}
                          €/m²)
                        </div>
                      )}
                  </div>
                )}

              {/* Plausibility check */}
              {waterPlausible !== undefined && (
                <div className="pt-2 border-t text-xs text-muted-foreground">
                  {waterPlausible ? (
                    <span className="text-green-600">✓ Summe passt</span>
                  ) : (
                    <span>Summe nicht prüfbar</span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Wärme card */}
        {(energyBreakdown.warmWater ||
          energyBreakdown.heating ||
          energyBreakdown.ventilationHeat) && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Wärme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Total */}
              {heatingTotal !== null && (
                <div className="pb-2 border-b text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gesamt Heizkosten:</span>
                    <span className="font-semibold tabular-nums">{formatEurValue(heatingTotal)}</span>
                  </div>
                </div>
              )}

              {/* Warmwasser */}
              {energyBreakdown.warmWater && (
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Warmwasser</span>
                    <span className="tabular-nums">
                      {formatEurValue(energyBreakdown.warmWater.totalEur)}
                    </span>
                  </div>
                  <div className="space-y-0.5 pl-3 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Grundkosten:</span>
                      <span className="tabular-nums">
                        {formatEurValue(energyBreakdown.warmWater.baseEur)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Verbrauchskosten:</span>
                      <span className="tabular-nums">
                        {formatEurValue(energyBreakdown.warmWater.variableEur)}
                      </span>
                    </div>
                    {energyBreakdown.warmWater.consumptionM3 !== null &&
                      energyBreakdown.warmWater.consumptionM3 !== undefined && (
                        <div className="flex justify-between">
                          <span>Verbrauch:</span>
                          <span className="tabular-nums">
                            {energyBreakdown.warmWater.consumptionM3.toLocaleString("de-DE", {
                              minimumFractionDigits: 3,
                              maximumFractionDigits: 3,
                            })}{" "}
                            m³
                          </span>
                        </div>
                      )}
                    {energyBreakdown.warmWater.unitPriceEurPerM3 !== null &&
                      energyBreakdown.warmWater.unitPriceEurPerM3 !== undefined && (
                        <div className="flex justify-between">
                          <span>Preis:</span>
                          <span className="tabular-nums">
                            {energyBreakdown.warmWater.unitPriceEurPerM3.toLocaleString("de-DE", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{" "}
                            €/m³
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Heizung */}
              {energyBreakdown.heating && (
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Heizung</span>
                    <span className="tabular-nums">
                      {formatEurValue(energyBreakdown.heating.totalEur)}
                    </span>
                  </div>
                  <div className="space-y-0.5 pl-3 text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Grundkosten:</span>
                      <span className="tabular-nums">
                        {formatEurValue(energyBreakdown.heating.baseEur)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Verbrauchskosten:</span>
                      <span className="tabular-nums">
                        {formatEurValue(energyBreakdown.heating.variableEur)}
                      </span>
                    </div>
                    {energyBreakdown.heating.consumptionUnits !== null &&
                      energyBreakdown.heating.consumptionUnits !== undefined && (
                        <div className="flex justify-between">
                          <span>Verbrauch:</span>
                          <span className="tabular-nums">
                            {energyBreakdown.heating.consumptionUnits.toLocaleString("de-DE")}{" "}
                            Einheiten
                          </span>
                        </div>
                      )}
                    {energyBreakdown.heating.unitPriceEurPerUnit !== null &&
                      energyBreakdown.heating.unitPriceEurPerUnit !== undefined && (
                        <div className="flex justify-between">
                          <span>Preis:</span>
                          <span className="tabular-nums">
                            {formatEur(
                              energyBreakdown.heating.unitPriceEurPerUnit
                            ).replace("€", "")}{" "}
                            €/Einheit
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Lüftungswärme */}
              {energyBreakdown.ventilationHeat && (
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Lüftungswärme</span>
                    <span className="tabular-nums">
                      {formatEurValue(energyBreakdown.ventilationHeat.totalEur)}
                    </span>
                  </div>
                  {unitAreaM2 &&
                    energyBreakdown.ventilationHeat.rateEurPerM2 !== null &&
                    energyBreakdown.ventilationHeat.rateEurPerM2 !== undefined && (
                      <div className="pl-3 text-xs text-muted-foreground">
                        nach Fläche ({formatEur(energyBreakdown.ventilationHeat.rateEurPerM2)}{" "}
                        €/m²)
                      </div>
                    )}
                </div>
              )}

              {/* Plausibility check */}
              {heatPlausible !== undefined && (
                <div className="pt-2 border-t text-xs text-muted-foreground">
                  {heatPlausible ? (
                    <span className="text-green-600">✓ Summe passt</span>
                  ) : (
                    <span>Summe nicht prüfbar</span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
