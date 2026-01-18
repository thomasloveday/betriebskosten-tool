"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Bill, PartialBill } from "@/lib/schema"
import { formatEur } from "@/lib/format"

// Form schema - all fields optional except heating total (which is required in BillSchema)
const BillEditFormSchema = z.object({
  // Meta
  periodStart: z.string().optional().or(z.literal("")),
  periodEnd: z.string().optional().or(z.literal("")),
  livingAreaM2: z.string().optional().or(z.literal("")),

  // Costs
  totalAnnualEur: z.string().optional().or(z.literal("")),
  heatingTotal: z.string().optional().or(z.literal("")),
  heatingVariable: z.string().optional().or(z.literal("")),
  heatingFixed: z.string().optional().or(z.literal("")),
  warmWaterTotal: z.string().optional().or(z.literal("")),
  coldWaterTotal: z.string().optional().or(z.literal("")),
  coldWaterVolume: z.string().optional().or(z.literal("")),
  otherOperatingCosts: z.string().optional().or(z.literal("")),
})

type BillEditFormData = z.infer<typeof BillEditFormSchema>

interface BillEditFormProps {
  bill: Bill
  onSubmit: (data: PartialBill) => void
}

// Helper to parse currency string to number
function parseCurrency(value: string | undefined): number | undefined {
  if (!value || value.trim() === "") return undefined
  // Remove currency symbols, spaces, and convert comma to dot
  const cleaned = value.replace(/[€\s]/g, "").replace(",", ".")
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? undefined : parsed
}

// Helper to format number as string for input (with 2 decimals)
function formatCurrencyInput(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) return ""
  return value.toFixed(2)
}

export function BillEditForm({ bill, onSubmit }: BillEditFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BillEditFormData>({
    resolver: zodResolver(BillEditFormSchema),
    defaultValues: {
      periodStart: bill.meta.periodStart || "",
      periodEnd: bill.meta.periodEnd || "",
      livingAreaM2: bill.meta.livingAreaM2?.toString() || "",
      totalAnnualEur: formatCurrencyInput(bill.costs.totalAnnualEur),
      heatingTotal: formatCurrencyInput(bill.costs.heating.annualEurTotal),
      heatingVariable: formatCurrencyInput(bill.costs.heating.annualEurVariable),
      heatingFixed: formatCurrencyInput(bill.costs.heating.annualEurFixed),
      warmWaterTotal: formatCurrencyInput(bill.costs.warmWater?.annualEurTotal),
      coldWaterTotal: formatCurrencyInput(bill.costs.coldWater?.annualEurTotal),
      coldWaterVolume: formatCurrencyInput(bill.costs.coldWater?.volumeM3),
      otherOperatingCosts: formatCurrencyInput(bill.costs.otherOperatingCostsAnnualEur),
    },
  })

  const onFormSubmit = (data: BillEditFormData) => {
    // Parse all currency values
    const totalAnnualEur = parseCurrency(data.totalAnnualEur)
    const heatingTotal = parseCurrency(data.heatingTotal)
    const heatingVariable = parseCurrency(data.heatingVariable)
    const heatingFixed = parseCurrency(data.heatingFixed)
    const warmWaterTotal = parseCurrency(data.warmWaterTotal)
    const coldWaterTotal = parseCurrency(data.coldWaterTotal)
    const coldWaterVolume = parseCurrency(data.coldWaterVolume)
    const otherOperatingCosts = parseCurrency(data.otherOperatingCosts)
    const livingAreaM2 = data.livingAreaM2
      ? parseFloat(data.livingAreaM2)
      : undefined

    // Calculate variable share if we have the necessary data
    let variableShare: number | undefined
    if (heatingTotal !== undefined && heatingTotal > 0) {
      if (heatingVariable !== undefined && heatingFixed !== undefined) {
        // If both variable and fixed are provided, calculate share from total
        variableShare = heatingVariable / heatingTotal
      } else if (heatingVariable !== undefined) {
        // If only variable is provided, calculate share from total
        variableShare = heatingVariable / heatingTotal
      } else if (heatingFixed !== undefined) {
        // If only fixed is provided, calculate share from total
        variableShare = (heatingTotal - heatingFixed) / heatingTotal
      }
    }

    // Build the partial bill update
    // Ensure required fields are always provided (required by schema) - use form value or existing bill value
    const totalAnnualEurValue = totalAnnualEur !== undefined ? totalAnnualEur : bill.costs.totalAnnualEur
    const heatingAnnualEurTotal = heatingTotal !== undefined ? heatingTotal : bill.costs.heating.annualEurTotal
    
    const update: PartialBill = {
      meta: {
        periodStart: data.periodStart || undefined,
        periodEnd: data.periodEnd || undefined,
        livingAreaM2: livingAreaM2 && !isNaN(livingAreaM2) ? livingAreaM2 : undefined,
      },
      costs: {
        totalAnnualEur: totalAnnualEurValue,
        heating: {
          annualEurTotal: heatingAnnualEurTotal,
          ...(heatingVariable !== undefined && { annualEurVariable: heatingVariable }),
          ...(heatingFixed !== undefined && { annualEurFixed: heatingFixed }),
          ...(variableShare !== undefined && { variableShare }),
        },
        ...(warmWaterTotal !== undefined && {
          warmWater: {
            annualEurTotal: warmWaterTotal,
          },
        }),
        ...(coldWaterTotal !== undefined && {
          coldWater: {
            annualEurTotal: coldWaterTotal,
            ...(coldWaterVolume !== undefined && { volumeM3: coldWaterVolume }),
          },
        }),
        ...(otherOperatingCosts !== undefined && {
          otherOperatingCostsAnnualEur: otherOperatingCosts,
        }),
      },
    }

    onSubmit(update)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Zeitraum */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Zeitraum</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="periodStart">
              Startdatum <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="periodStart"
              type="date"
              {...register("periodStart")}
              placeholder="YYYY-MM-DD"
            />
            {errors.periodStart && (
              <p className="text-xs text-destructive">{errors.periodStart.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="periodEnd">
              Enddatum <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="periodEnd"
              type="date"
              {...register("periodEnd")}
              placeholder="YYYY-MM-DD"
            />
            {errors.periodEnd && (
              <p className="text-xs text-destructive">{errors.periodEnd.message}</p>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="livingAreaM2">
            Wohnfläche (m²) <span className="text-xs text-muted-foreground">(Manuell)</span>
          </Label>
          <Input
            id="livingAreaM2"
            type="number"
            step="0.1"
            {...register("livingAreaM2")}
            placeholder="z.B. 65"
          />
        </div>
      </div>

      {/* Gesamtbetrag */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Gesamtbetrag</h3>
        <div className="space-y-2">
          <Label htmlFor="totalAnnualEur">
            Jahresgesamt (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
          </Label>
          <Input
            id="totalAnnualEur"
            type="text"
            {...register("totalAnnualEur")}
            placeholder="z.B. 2840.50"
          />
          {errors.totalAnnualEur && (
            <p className="text-xs text-destructive">{errors.totalAnnualEur.message}</p>
          )}
        </div>
      </div>

      {/* Heizung */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Heizung</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="heatingTotal">
              Gesamt (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="heatingTotal"
              type="text"
              {...register("heatingTotal")}
              placeholder="z.B. 1420.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="heatingVariable">
              Variabel (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="heatingVariable"
              type="text"
              {...register("heatingVariable")}
              placeholder="z.B. 852.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="heatingFixed">
              Fix (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="heatingFixed"
              type="text"
              {...register("heatingFixed")}
              placeholder="z.B. 568.00"
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Geben Sie den Gesamtbetrag und optional die Aufteilung in variabel und fix ein.
        </p>
      </div>

      {/* Warmwasser */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Warmwasser</h3>
        <div className="space-y-2">
          <Label htmlFor="warmWaterTotal">
            Gesamt (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
          </Label>
          <Input
            id="warmWaterTotal"
            type="text"
            {...register("warmWaterTotal")}
            placeholder="z.B. 320.00"
          />
        </div>
      </div>

      {/* Kaltwasser */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Kaltwasser</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="coldWaterTotal">
              Gesamt (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="coldWaterTotal"
              type="text"
              {...register("coldWaterTotal")}
              placeholder="z.B. 180.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="coldWaterVolume">
              Volumen (m³) <span className="text-xs text-muted-foreground">(Manuell)</span>
            </Label>
            <Input
              id="coldWaterVolume"
              type="text"
              {...register("coldWaterVolume")}
              placeholder="z.B. 45.0"
            />
          </div>
        </div>
      </div>

      {/* Sonstige Betriebskosten */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Sonstige Betriebskosten</h3>
        <div className="space-y-2">
          <Label htmlFor="otherOperatingCosts">
            Gesamt (€) <span className="text-xs text-muted-foreground">(Manuell)</span>
          </Label>
          <Input
            id="otherOperatingCosts"
            type="text"
            {...register("otherOperatingCosts")}
            placeholder="z.B. 920.50"
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Speichere..." : "Änderungen speichern"}
        </Button>
      </div>
    </form>
  )
}
