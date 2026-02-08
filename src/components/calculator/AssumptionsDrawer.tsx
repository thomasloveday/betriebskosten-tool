"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { SourceLink } from "@/components/SourceLink"
import { modelConstants, modelAssumptions } from "@/lib/sources-and-assumptions"
import { TotalSavings } from "@/lib/calc/types"
import { Bill } from "@/lib/schema"

interface AssumptionsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  savings: TotalSavings
  bill: Bill
}

export function AssumptionsDrawer({
  open,
  onOpenChange,
  savings,
  bill,
}: AssumptionsDrawerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Annahmen und Datenquellen</DialogTitle>
        <DialogDescription>
          Alle im Modell verwendeten Annahmen, Konstanten und Quellen.
        </DialogDescription>
        <DialogClose />
      </DialogHeader>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <div className="space-y-6">
          {/* Duschtemperaturen */}
          <div className="space-y-2">
            <h3 className="font-semibold">Duschtemperaturen</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kühl:</span>
                <span className="text-muted-foreground">
                  {modelConstants.showerTemperatures.cool.value} {modelConstants.showerTemperatures.cool.unit}
                </span>
                <SourceLink sourceId={modelConstants.showerTemperatures.cool.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Normal:</span>
                <span className="text-muted-foreground">
                  {modelConstants.showerTemperatures.normal.value} {modelConstants.showerTemperatures.normal.unit}
                </span>
                <SourceLink sourceId={modelConstants.showerTemperatures.normal.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Warm:</span>
                <span className="text-muted-foreground">
                  {modelConstants.showerTemperatures.warm.value} {modelConstants.showerTemperatures.warm.unit}
                </span>
                <SourceLink sourceId={modelConstants.showerTemperatures.warm.sourceId} />
              </div>
            </div>
          </div>

          {/* Durchflussraten */}
          <div className="space-y-2">
            <h3 className="font-semibold">Durchflussraten</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Standard-Duschkopf:</span>
                <span className="text-muted-foreground">
                  {modelConstants.flowRateNormal.value} {modelConstants.flowRateNormal.unit}
                </span>
                <SourceLink sourceId={modelConstants.flowRateNormal.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Sparduschkopf:</span>
                <span className="text-muted-foreground">
                  {modelConstants.flowRateSaving.value} {modelConstants.flowRateSaving.unit}
                </span>
                <SourceLink sourceId={modelConstants.flowRateSaving.sourceId} />
              </div>
            </div>
          </div>

          {/* Wassertemperaturen */}
          <div className="space-y-2">
            <h3 className="font-semibold">Wassertemperaturen</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kaltwasser-Zulauf:</span>
                <span className="text-muted-foreground">
                  {modelConstants.coldWaterInletTemp.value} {modelConstants.coldWaterInletTemp.unit}
                </span>
                <span className="text-xs text-muted-foreground">({modelConstants.coldWaterInletTemp.note})</span>
                <SourceLink sourceId={modelConstants.coldWaterInletTemp.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Warmwasser-Speicher:</span>
                <span className="text-muted-foreground">
                  {modelConstants.hotWaterStorageTemp.value} {modelConstants.hotWaterStorageTemp.unit}
                </span>
                <span className="text-xs text-muted-foreground">({modelConstants.hotWaterStorageTemp.note})</span>
                <SourceLink sourceId={modelConstants.hotWaterStorageTemp.sourceId} />
              </div>
            </div>
          </div>

          {/* Warmwasser */}
          <div className="space-y-2">
            <h3 className="font-semibold">Warmwasser</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Duschanteil am Warmwasser:</span>
                <span className="text-muted-foreground">
                  {Math.round(modelConstants.showerShareOfHotWater.value * 100)}%
                </span>
                <SourceLink sourceId={modelConstants.showerShareOfHotWater.sourceId} />
              </div>
              <p className="text-xs text-muted-foreground pl-0">
                85% des Warmwassers entfällt auf Duschen/Baden; 15% auf Händewaschen (nicht verhaltensänderbar).
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Energiekosten:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.warmWater.ENERGY_COST_PER_KWH_EUR} €/kWh
                  {bill.costs.warmWater?.annualEurTotal
                    ? " (geschätzt)"
                    : " (Standardannahme)"}
                </span>
              </div>
            </div>
          </div>

          {/* Kaltwasser */}
          <div className="space-y-2">
            <h3 className="font-semibold">Kaltwasser</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kosten pro m³:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.coldWater.COST_PER_M3_EUR} €
                  {bill.costs.coldWater?.annualEurTotal &&
                  bill.costs.coldWater?.volumeM3
                    ? " (aus Abrechnung)"
                    : " (Standardannahme)"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kaltwasser-Anteil am Duschen:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.coldWater.COLD_WATER_SHARE_OF_SHOWER * 100}%
                </span>
              </div>
            </div>
          </div>

          {/* Heizung */}
          <div className="space-y-2">
            <h3 className="font-semibold">Heizung</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Variabler Anteil:</span>
                <span className="text-muted-foreground">
                  {savings.breakdown.heating.assumptions.variableShare
                    ? `${(savings.breakdown.heating.assumptions.variableShare * 100).toFixed(0)}%`
                    : "60%"}
                  {savings.breakdown.heating.assumptions.source === "bill"
                    ? " (aus Abrechnung)"
                    : " (Standardannahme)"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Einsparung pro Grad:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.heating.SAVINGS_PER_DEGREE_PERCENT * 100}%
                </span>
                <SourceLink sourceId={modelConstants.heatingSavingsPerDegree.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Einsparung durch Lüften:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.heating.VENTILATION_SAVINGS_PERCENT * 100}%
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Grundkosten-Anteil:</span>
                <span className="text-muted-foreground">
                  {modelConstants.baseCostRatio.value * 100}%
                </span>
                <span className="text-xs text-muted-foreground">({modelConstants.baseCostRatio.note})</span>
                <SourceLink sourceId={modelConstants.baseCostRatio.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Verbrauchskosten-Anteil:</span>
                <span className="text-muted-foreground">
                  {modelConstants.consumptionCostRatio.value * 100}%
                </span>
                <SourceLink sourceId={modelConstants.consumptionCostRatio.sourceId} />
              </div>
            </div>
          </div>

          {/* Modellannahmen */}
          <div className="space-y-2">
            <h3 className="font-semibold">Modellannahmen</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {modelAssumptions.map((a) => (
                <li key={a.id} className="flex gap-2">
                  <span className="text-neutral-400 select-none">•</span>
                  <span>{a.descriptionDe}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Hinweis: Die Berechnungen basieren auf Schätzungen und können je
              nach individueller Situation variieren. Die drei grau hinterlegten
              Eingabefelder (Zulauftemperatur, Speichertemperatur, Duschanteil) können
              bei Bedarf angepasst werden.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
