"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { BaselineRecap } from "@/components/calculator/BaselineRecap"
import { WarmWaterModule } from "@/components/calculator/WarmWaterModule"
import { ColdWaterModule } from "@/components/calculator/ColdWaterModule"
import { HeatingModule } from "@/components/calculator/HeatingModule"
import { ResultsPanel } from "@/components/calculator/ResultsPanel"
import { AssumptionsDrawer } from "@/components/calculator/AssumptionsDrawer"
import { billStore } from "@/lib/store"
import { Bill } from "@/lib/schema"
import {
  CalculatorInputs,
  WarmWaterInputs,
  HeatingInputs,
} from "@/lib/calc/types"
import { calcTotalSavings } from "@/lib/calc"

// Default inputs (baseline behavior)
const DEFAULT_INPUTS: CalculatorInputs = {
  warmWater: {
    showerMinutes: 15,
    showersPerWeek: 7,
    flowPreset: "standard",
    temperaturePreset: "warm",
  },
  coldWater: {},
  heating: {
    targetTemperature: 20,
    ventilationToggle: false,
  },
}

export default function CalculatorPage() {
  const router = useRouter()
  const [bill, setBill] = useState<Bill | null>(null)
  const [inputs, setInputs] = useState<CalculatorInputs>(DEFAULT_INPUTS)
  const [assumptionsOpen, setAssumptionsOpen] = useState(false)

  useEffect(() => {
    const storedBill = billStore.getBill()
    if (!storedBill) {
      // If no bill, redirect to home
      router.push("/betriebskosten")
      return
    }
    setBill(storedBill)
  }, [router])

  // Calculate savings whenever inputs or bill changes
  const savings = useMemo(() => {
    if (!bill) return null
    try {
      return calcTotalSavings(inputs, bill)
    } catch (error) {
      console.error("Error calculating savings:", error)
      return null
    }
  }, [inputs, bill])

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS)
  }

  const handleWarmWaterChange = (warmWater: WarmWaterInputs) => {
    setInputs((prev) => ({ ...prev, warmWater }))
  }

  const handleHeatingChange = (heating: HeatingInputs) => {
    setInputs((prev) => ({ ...prev, heating }))
  }

  if (!bill) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Lade Abrechnung...</p>
      </div>
    )
  }

  // Check if critical bill data is missing
  const hasCriticalData =
    bill.costs.heating.annualEurTotal > 0 ||
    bill.costs.warmWater?.annualEurTotal ||
    bill.costs.coldWater?.annualEurTotal

  if (!hasCriticalData) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Rechner</h1>
          <p className="text-muted-foreground">
            Berechnen Sie, wie sich Verhaltensänderungen auf Ihre
            Betriebskosten auswirken.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Um den Rechner zu nutzen, benötigen wir mindestens einige
                Grundwerte aus Ihrer Abrechnung.
              </p>
              <Button asChild>
                <Link href="/betriebskosten/bill">Zur Abrechnung zurück</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!savings) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Berechne Einsparungen...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold">Rechner</h1>
        <p className="text-muted-foreground">
          Berechnen Sie, wie sich Verhaltensänderungen auf Ihre
          Betriebskosten auswirken.
        </p>
      </div>

      {/* Baseline Recap */}
      <BaselineRecap bill={bill} />

      {/* Calculator Modules and Results */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Calculator Modules */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-2xl font-semibold">Verhalten anpassen</h2>

          <Accordion type="multiple" defaultValue="warmWater">
            <AccordionItem value="warmWater">
              <AccordionTrigger>Warmwasser: Duschen</AccordionTrigger>
              <AccordionContent>
                <WarmWaterModule
                  inputs={inputs.warmWater}
                  onChange={handleWarmWaterChange}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="coldWater">
              <AccordionTrigger>Kaltwasser</AccordionTrigger>
              <AccordionContent>
                <ColdWaterModule />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="heating">
              <AccordionTrigger>Heizung</AccordionTrigger>
              <AccordionContent>
                <HeatingModule
                  inputs={inputs.heating}
                  onChange={handleHeatingChange}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Right: Results Panel (sticky) */}
        <div className="lg:col-span-1">
          <ResultsPanel
            savings={savings}
            bill={bill}
            onShowAssumptions={() => setAssumptionsOpen(true)}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* Assumptions Drawer */}
      <AssumptionsDrawer
        open={assumptionsOpen}
        onOpenChange={setAssumptionsOpen}
        savings={savings}
        bill={bill}
      />
    </div>
  )
}
