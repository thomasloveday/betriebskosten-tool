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
import { ScenarioAShowerModule } from "@/components/calculator/ScenarioAShowerModule"
import { ColdWaterModule } from "@/components/calculator/ColdWaterModule"
import { HeatingModule } from "@/components/calculator/HeatingModule"
import { ResultsPanel } from "@/components/calculator/ResultsPanel"
import { AssumptionsDrawer } from "@/components/calculator/AssumptionsDrawer"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { billStore } from "@/lib/store"
import { Bill } from "@/lib/schema"
import {
  CalculatorInputs,
  HeatingInputs,
} from "@/lib/calc/types"
import { calcHeatingSavings, getAllAssumptions } from "@/lib/calc"
import { calculateScenarioA } from "@/lib/calculator/scenarioA"
import type { ScenarioAInputs } from "@/lib/calculator/scenarioA.types"

// Scenario A defaults (workbook example: baseline 8 min Warm 7/week, scenario 6 min Kühl 5/week)
const DEFAULT_SCENARIO_A_INPUTS: ScenarioAInputs = {
  hasLowFlowShowerHeadBaseline: true,
  showerMinutesBaseline: 8,
  showerTempBaselineLabel: "Warm",
  showersPerWeekBaseline: 7,
  hasLowFlowShowerHeadScenario: true,
  showerMinutesScenario: 6,
  showerTempScenarioLabel: "Kühl",
  showersPerWeekScenario: 5,
  coldInletTempC: 11.4,
  hotStorageTempC: 60,
  showerWarmWaterShareOfTotal: 0.85,
}

// Default inputs for heating (unchanged)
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
  const [scenarioAInputs, setScenarioAInputs] =
    useState<ScenarioAInputs>(DEFAULT_SCENARIO_A_INPUTS)
  const [assumptionsOpen, setAssumptionsOpen] = useState(false)

  useEffect(() => {
    const storedBill = billStore.getBill()
    if (!storedBill) {
      router.push("/betriebskosten")
      return
    }
    setBill(storedBill)
  }, [router])

  const scenarioAOutputs = useMemo(() => {
    if (!bill) return null
    try {
      return calculateScenarioA(bill, scenarioAInputs)
    } catch (error) {
      console.error("Error calculating Scenario A:", error)
      return null
    }
  }, [bill, scenarioAInputs])

  const heatingSavings = useMemo(() => {
    if (!bill) return null
    try {
      return calcHeatingSavings(inputs.heating, bill)
    } catch (error) {
      console.error("Error calculating heating savings:", error)
      return null
    }
  }, [bill, inputs.heating])

  const savings = useMemo(() => {
    if (!bill) return null
    const scenarioA = scenarioAOutputs?.annualSavingEur ?? 0
    const heatingEur = 0
    const annualEur = scenarioA + heatingEur
    return {
      annualEur: Math.max(0, annualEur),
      monthlyEur: Math.max(0, annualEur / 12),
      scenarioA: scenarioAOutputs,
      heating: {
        annualEur: 0,
        monthlyEur: 0,
        assumptions: {},
      },
      breakdown: {
        warmWater: {
          annualEur: scenarioAOutputs?.annualSavingWarmWaterEur ?? 0,
          monthlyEur: (scenarioAOutputs?.annualSavingWarmWaterEur ?? 0) / 12,
          assumptions: {},
        },
        coldWater: {
          annualEur: scenarioAOutputs?.annualSavingColdWaterEur ?? 0,
          monthlyEur: (scenarioAOutputs?.annualSavingColdWaterEur ?? 0) / 12,
          assumptions: {},
        },
        heating: {
          annualEur: 0,
          monthlyEur: 0,
          assumptions: {},
        },
      },
      assumptions: getAllAssumptions(),
    }
  }, [scenarioAOutputs])

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS)
    setScenarioAInputs(DEFAULT_SCENARIO_A_INPUTS)
  }

  const handleScenarioAChange = (next: ScenarioAInputs) => {
    setScenarioAInputs(next)
  }

  const handleHeatingChange = (heating: HeatingInputs) => {
    setInputs((prev) => ({ ...prev, heating }))
  }

  if (!bill) {
    return (
      <div className="min-h-screen bg-neutral-50/80">
        <div className="flex gap-0">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8 flex items-center justify-center">
            <p className="text-muted-foreground">Lade Abrechnung...</p>
          </main>
        </div>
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
      <div className="min-h-screen bg-neutral-50/80">
        <div className="flex gap-0">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8">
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
          </main>
        </div>
      </div>
    )
  }

  if (!savings) {
    return (
      <div className="min-h-screen bg-neutral-50/80">
        <div className="flex gap-0">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8 flex items-center justify-center">
            <p className="text-muted-foreground">Berechne Einsparungen...</p>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50/80">
      <div className="flex gap-0">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8">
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

                <Accordion type="multiple" defaultValue="scenarioA">
                  <AccordionItem value="scenarioA">
                    <AccordionTrigger>Szenario A: Duschen</AccordionTrigger>
                    <AccordionContent>
                      <ScenarioAShowerModule
                        inputs={scenarioAInputs}
                        onChange={handleScenarioAChange}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  {/* Kaltwasser – commented out for now
            <AccordionItem value="coldWater">
              <AccordionTrigger>Kaltwasser</AccordionTrigger>
              <AccordionContent>
                <ColdWaterModule />
              </AccordionContent>
            </AccordionItem>
            */}

                  {/* Heizung – commented out for now
            <AccordionItem value="heating">
              <AccordionTrigger>Heizung</AccordionTrigger>
              <AccordionContent>
                <HeatingModule
                  inputs={inputs.heating}
                  onChange={handleHeatingChange}
                />
              </AccordionContent>
            </AccordionItem>
            */}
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
        </main>
      </div>
    </div>
  )
}
