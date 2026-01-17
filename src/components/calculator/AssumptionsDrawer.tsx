"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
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
          Übersicht der verwendeten Annahmen und ob Werte aus der Abrechnung
          stammen oder geschätzt wurden.
        </DialogDescription>
        <DialogClose />
      </DialogHeader>
      <DialogContent>
        <div className="space-y-6">
          {/* Warm Water */}
          <div className="space-y-2">
            <h3 className="font-semibold">Warmwasser</h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">Durchfluss Standard:</span>{" "}
                {savings.assumptions.warmWater.FLOW_STANDARD} L/min
              </p>
              <p>
                <span className="font-medium">Durchfluss Spar:</span>{" "}
                {savings.assumptions.warmWater.FLOW_SPAR} L/min
              </p>
              <p>
                <span className="font-medium">Energiekosten:</span>{" "}
                {savings.assumptions.warmWater.ENERGY_COST_PER_KWH_EUR} €/kWh
                {bill.costs.warmWater?.annualEurTotal
                  ? " (geschätzt)"
                  : " (Standardannahme)"}
              </p>
            </div>
          </div>

          {/* Cold Water */}
          <div className="space-y-2">
            <h3 className="font-semibold">Kaltwasser</h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">Kosten pro m³:</span>{" "}
                {savings.assumptions.coldWater.COST_PER_M3_EUR} €
                {bill.costs.coldWater?.annualEurTotal &&
                bill.costs.coldWater?.volumeM3
                  ? " (aus Abrechnung)"
                  : " (Standardannahme)"}
              </p>
              <p>
                <span className="font-medium">Kaltwasser-Anteil am Duschen:</span>{" "}
                {savings.assumptions.coldWater.COLD_WATER_SHARE_OF_SHOWER * 100}%
              </p>
            </div>
          </div>

          {/* Heating */}
          <div className="space-y-2">
            <h3 className="font-semibold">Heizung</h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium">Variabler Anteil:</span>{" "}
                {savings.breakdown.heating.assumptions.variableShare
                  ? `${(savings.breakdown.heating.assumptions.variableShare * 100).toFixed(0)}%`
                  : "60%"}
                {savings.breakdown.heating.assumptions.source === "bill"
                  ? " (aus Abrechnung)"
                  : " (Standardannahme)"}
              </p>
              <p>
                <span className="font-medium">Einsparung pro Grad:</span>{" "}
                {savings.assumptions.heating.SAVINGS_PER_DEGREE_PERCENT * 100}%
              </p>
              <p>
                <span className="font-medium">Einsparung durch Lüften:</span>{" "}
                {savings.assumptions.heating.VENTILATION_SAVINGS_PERCENT * 100}%
              </p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Hinweis: Die Berechnungen basieren auf Schätzungen und können je
              nach individueller Situation variieren.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
