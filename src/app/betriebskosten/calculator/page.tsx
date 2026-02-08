"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Collapsible } from "@/components/ui/collapsible"
import { SourceLink } from "@/components/SourceLink"
import { ScenarioAShowerModule } from "@/components/calculator/ScenarioAShowerModule"
import { AssumptionsDrawer } from "@/components/calculator/AssumptionsDrawer"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { PageHeader } from "@/components/dashboard/PageHeader"
import {
  PanelCard,
  PanelCardContent,
  PanelCardHeader,
  PanelCardTitle,
} from "@/components/dashboard/PanelCard"
import { billStore } from "@/lib/store"
import { Bill } from "@/lib/schema"
import { getAllAssumptions } from "@/lib/calc"
import { calculateScenarioA } from "@/lib/calculator/scenarioA"
import type { ScenarioAInputs } from "@/lib/calculator/scenarioA.types"
import { formatEur, formatMonthEur, formatM3 } from "@/lib/format"
import { modelConstants, modelAssumptions } from "@/lib/sources-and-assumptions"
import { Tooltip } from "@/components/ui/tooltip"
import { ModelScopeInfo } from "@/components/ModelScopeInfo"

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

export default function CalculatorPage() {
  const router = useRouter()
  const [bill, setBill] = useState<Bill | null>(null)
  const [scenarioAInputs, setScenarioAInputs] =
    useState<ScenarioAInputs>(DEFAULT_SCENARIO_A_INPUTS)
  const [assumptionsOpen, setAssumptionsOpen] = useState(false)
  const [costView, setCostView] = useState<"yearly" | "monthly">("yearly")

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

  const savings = useMemo(() => {
    if (!bill) return null
    const scenarioA = scenarioAOutputs?.annualSavingEur ?? 0
    const annualEur = scenarioA
    return {
      annualEur: Math.max(0, annualEur),
      monthlyEur: Math.max(0, annualEur / 12),
      scenarioA: scenarioAOutputs,
      heating: {
        annualEur: 0,
        monthlyEur: 0,
        assumptions: {} as Record<string, any>,
      },
      breakdown: {
        warmWater: {
          annualEur: scenarioAOutputs?.annualSavingWarmWaterEur ?? 0,
          monthlyEur: (scenarioAOutputs?.annualSavingWarmWaterEur ?? 0) / 12,
          assumptions: {} as Record<string, any>,
        },
        coldWater: {
          annualEur: scenarioAOutputs?.annualSavingColdWaterEur ?? 0,
          monthlyEur: (scenarioAOutputs?.annualSavingColdWaterEur ?? 0) / 12,
          assumptions: {} as Record<string, any>,
        },
        heating: {
          annualEur: 0,
          monthlyEur: 0,
          assumptions: {} as Record<string, any>,
        },
      },
      assumptions: getAllAssumptions(),
    }
  }, [scenarioAOutputs])

  const handleScenarioAChange = (next: ScenarioAInputs) => {
    setScenarioAInputs(next)
  }

  const handleReset = () => {
    setScenarioAInputs(DEFAULT_SCENARIO_A_INPUTS)
  }

  // --- Shared shell for all loading / error states ---
  const shell = (content: React.ReactNode) => (
    <div className="min-h-screen bg-neutral-50/80">
      <div className="flex gap-0">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8">
          {content}
        </main>
      </div>
    </div>
  )

  if (!bill) {
    return shell(
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-muted-foreground">Lade Abrechnung...</p>
      </div>
    )
  }

  const hasCriticalData =
    bill.costs.heating.annualEurTotal > 0 ||
    bill.costs.warmWater?.annualEurTotal ||
    bill.costs.coldWater?.annualEurTotal

  if (!hasCriticalData) {
    return shell(
      <div className="space-y-8">
        <PageHeader
          title="Rechner"
          subtitle="Berechne, wie sich Verhaltensänderungen auf deine Betriebskosten auswirken."
        />
        <PanelCard>
          <PanelCardContent className="p-6">
            <div className="space-y-4">
              <p className="text-sm text-neutral-500">
                Um den Rechner zu nutzen, benötigen wir mindestens einige
                Grundwerte aus deiner Abrechnung.
              </p>
              <Button asChild>
                <Link href="/betriebskosten/bill">Zur Abrechnung zurück</Link>
              </Button>
            </div>
          </PanelCardContent>
        </PanelCard>
      </div>
    )
  }

  if (!savings) {
    return shell(
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-muted-foreground">Berechne Einsparungen...</p>
      </div>
    )
  }

  // Heating fixed (for cost card)
  const heatingFixed =
    bill.costs.heating.annualEurFixed ??
    bill.costs.heating.annualEurTotal * (1 - (bill.costs.heating.variableShare ?? 0.6))

  // Consumption data
  const wwM3Base = savings.scenarioA?.warmWaterM3Baseline ?? null
  const wwM3Scen = savings.scenarioA?.warmWaterM3Scenario ?? null
  const wwM3Save = savings.scenarioA?.warmWaterM3Saving ?? null
  const cwM3Base = savings.scenarioA?.coldWaterM3Baseline ?? null
  const cwM3Scen = savings.scenarioA?.coldWaterM3Scenario ?? null
  const cwM3Save = savings.scenarioA?.coldWaterM3Saving ?? null

  // Cost data: original and new amounts per category
  const wwEurBase = bill.costs.warmWater?.annualEurTotal ?? 0
  const wwEurSave = savings.breakdown.warmWater.annualEur
  const wwEurNew = Math.max(0, wwEurBase - wwEurSave)
  const cwEurBase = bill.costs.coldWater?.annualEurTotal ?? 0
  const cwEurSave = savings.breakdown.coldWater.annualEur
  const cwEurNew = Math.max(0, cwEurBase - cwEurSave)

  // Bar width helper: new value as % of original (full width = original)
  const barPct = (baseline: number | null, newVal: number | null) => {
    if (baseline == null || baseline <= 0 || newVal == null) return 100
    return Math.min(100, Math.max(0, (newVal / baseline) * 100))
  }

  const handleInputUpdate = (partial: Partial<ScenarioAInputs>) => {
    setScenarioAInputs((prev) => ({ ...prev, ...partial }))
  }

  return shell(
    <div className="space-y-5">
      {/* Page header with Annahmen button */}
      <PageHeader
        title="Rechner"
        subtitle="Berechne, wie sich Verhaltensänderungen auf deine Betriebskosten auswirken."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAssumptionsOpen(true)}
            className="rounded-xl"
          >
            Annahmen anzeigen
          </Button>
        }
      />

      {/* Duschszenario input */}
      <PanelCard>
        <PanelCardHeader>
          <PanelCardTitle>Duschszenario</PanelCardTitle>
        </PanelCardHeader>
        <PanelCardContent>
          <ScenarioAShowerModule
            inputs={scenarioAInputs}
            onChange={handleScenarioAChange}
          />
          <div className="mt-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={handleReset} className="text-xs text-neutral-500">
              Zurücksetzen
            </Button>
          </div>
        </PanelCardContent>
      </PanelCard>

      {/* Ersparnis — full width */}
      <PanelCard>
        <PanelCardHeader>
          <div className="flex items-center justify-between">
            <PanelCardTitle>Ersparnis</PanelCardTitle>
            <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setCostView("monthly")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${costView === "monthly" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}
              >
                Monat
              </button>
              <button
                type="button"
                onClick={() => setCostView("yearly")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${costView === "yearly" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}
              >
                Jahr
              </button>
            </div>
          </div>
        </PanelCardHeader>
        <PanelCardContent>
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3">
            <p className="text-3xl font-bold tabular-nums text-neutral-900">
              {costView === "yearly"
                ? <>{formatEur(savings.annualEur)} <span className="text-base font-normal text-neutral-500">/ Jahr</span></>
                : <>{formatMonthEur(savings.monthlyEur)} <span className="text-base font-normal text-neutral-500">/ Monat</span></>
              }
            </p>
          </div>
        </PanelCardContent>
      </PanelCard>

      {/* Results: Consumption + Cost side by side */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Consumption change card */}
        <PanelCard>
          <PanelCardHeader>
            <PanelCardTitle>Verbrauchsänderung</PanelCardTitle>
          </PanelCardHeader>
          <PanelCardContent>
            <ul className="space-y-5" role="list">
              {/* Warmwasser */}
              <li className="space-y-1.5">
                <span className="flex items-center gap-2 text-sm text-neutral-600">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-orange-400" aria-hidden />
                  Warmwasser
                </span>
                <div className="relative h-7 w-full overflow-hidden rounded-full bg-orange-100">
                  <div
                    className="absolute inset-y-0 left-0 flex h-full items-center justify-end rounded-full bg-orange-400 pr-2.5 transition-all duration-300 ease-out"
                    style={{ width: `${barPct(wwM3Base, wwM3Scen)}%` }}
                  >
                    {wwM3Scen != null && barPct(wwM3Base, wwM3Scen) >= 20 && (
                      <span className="truncate text-xs font-bold tabular-nums text-white">
                        {costView === "yearly" ? formatM3(wwM3Scen) : formatM3(wwM3Scen / 12)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-end text-xs">
                  <span className="font-medium tabular-nums text-orange-600">
                    {wwM3Save != null && wwM3Save > 0
                      ? `− ${costView === "yearly" ? formatM3(wwM3Save) : formatM3(wwM3Save / 12)}`
                      : ""}
                  </span>
                </div>
              </li>

              {/* Kaltwasser */}
              <li className="space-y-1.5">
                <span className="flex items-center gap-2 text-sm text-neutral-600">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-sky-400" aria-hidden />
                  Kaltwasser
                </span>
                <div className="relative h-7 w-full overflow-hidden rounded-full bg-sky-100">
                  <div
                    className="absolute inset-y-0 left-0 flex h-full items-center justify-end rounded-full bg-sky-400 pr-2.5 transition-all duration-300 ease-out"
                    style={{ width: `${barPct(cwM3Base, cwM3Scen)}%` }}
                  >
                    {cwM3Scen != null && barPct(cwM3Base, cwM3Scen) >= 20 && (
                      <span className="truncate text-xs font-bold tabular-nums text-white">
                        {costView === "yearly" ? formatM3(cwM3Scen) : formatM3(cwM3Scen / 12)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-end text-xs">
                  <span className="font-medium tabular-nums text-sky-600">
                    {cwM3Save != null && cwM3Save > 0
                      ? `− ${costView === "yearly" ? formatM3(cwM3Save) : formatM3(cwM3Save / 12)}`
                      : ""}
                  </span>
                </div>
              </li>
            </ul>
          </PanelCardContent>
        </PanelCard>

        {/* Kostenänderungen card */}
        <PanelCard>
          <PanelCardHeader>
            <PanelCardTitle>Kostenänderungen</PanelCardTitle>
          </PanelCardHeader>
          <PanelCardContent>
            <ul className="space-y-5" role="list">
              {/* Warmwasser */}
              <li className="space-y-1.5">
                <span className="flex items-center gap-2 text-sm text-neutral-600">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-orange-400" aria-hidden />
                  Warmwasser
                </span>
                <div className="relative h-7 w-full overflow-hidden rounded-full bg-orange-100">
                  <div
                    className="absolute inset-y-0 left-0 flex h-full items-center justify-end rounded-full bg-orange-400 pr-2.5 transition-all duration-300 ease-out"
                    style={{ width: `${barPct(wwEurBase, wwEurNew)}%` }}
                  >
                    {barPct(wwEurBase, wwEurNew) >= 20 && (
                      <span className="truncate text-xs font-bold tabular-nums text-white">
                        {costView === "yearly" ? formatEur(wwEurNew) : formatMonthEur(wwEurNew / 12)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-end text-xs">
                  <span className="font-medium tabular-nums text-orange-600">
                    − {costView === "yearly" ? formatEur(wwEurSave) : formatMonthEur(wwEurSave / 12)}
                  </span>
                </div>
              </li>

              {/* Kaltwasser */}
              <li className="space-y-1.5">
                <span className="flex items-center gap-2 text-sm text-neutral-600">
                  <span className="h-3 w-3 shrink-0 rounded-full bg-sky-400" aria-hidden />
                  Kaltwasser
                </span>
                <div className="relative h-7 w-full overflow-hidden rounded-full bg-sky-100">
                  <div
                    className="absolute inset-y-0 left-0 flex h-full items-center justify-end rounded-full bg-sky-400 pr-2.5 transition-all duration-300 ease-out"
                    style={{ width: `${barPct(cwEurBase, cwEurNew)}%` }}
                  >
                    {barPct(cwEurBase, cwEurNew) >= 20 && (
                      <span className="truncate text-xs font-bold tabular-nums text-white">
                        {costView === "yearly" ? formatEur(cwEurNew) : formatMonthEur(cwEurNew / 12)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-end text-xs">
                  <span className="font-medium tabular-nums text-sky-600">
                    − {costView === "yearly" ? formatEur(cwEurSave) : formatMonthEur(cwEurSave / 12)}
                  </span>
                </div>
              </li>

              {/* Heizung (Grundkosten) */}
              <li className="space-y-1.5 pt-2 border-t border-neutral-100">
                <div className="flex items-center justify-between text-sm text-neutral-500">
                  <Tooltip
                    content="Flächenbasierte Heizkosten, die unabhängig vom Verbrauch verteilt werden. Diese ändern sich nicht durch Verhaltensänderungen."
                  >
                    <span className="flex items-center gap-2 cursor-help">
                      <span className="h-3 w-3 shrink-0 rounded-full bg-neutral-300" aria-hidden />
                      Heizung (Grundkosten)
                      <svg className="h-3.5 w-3.5 text-neutral-400" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
                        <path fillRule="evenodd" d="M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0ZM9 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 8a1 1 0 0 1 2 0v3a1 1 0 1 1-2 0V8Z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </Tooltip>
                  <span className="tabular-nums">
                    {costView === "yearly" ? formatEur(heatingFixed) : formatMonthEur(heatingFixed / 12)}
                  </span>
                </div>
              </li>
            </ul>
          </PanelCardContent>
        </PanelCard>
      </div>

      {/* Model scope info */}
      <ModelScopeInfo variant="compact" />

      {/* Modellannahmen (anpassbar) — moved below results for compact layout */}
      <div className="rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 p-4 space-y-4">
        <p className="text-sm font-medium text-muted-foreground">
          Modellannahmen (anpassbar) — Werte aus Quellen, Sie können sie bei Bedarf ändern.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Label htmlFor="cold-temp">Kaltwasser-Zulauftemperatur (°C)</Label>
              <SourceLink sourceId={modelConstants.coldWaterInletTemp.sourceId} />
            </div>
            <Input
              id="cold-temp"
              type="number"
              min={0}
              max={30}
              step={0.1}
              value={scenarioAInputs.coldInletTempC}
              onChange={(e) =>
                handleInputUpdate({ coldInletTempC: parseFloat(e.target.value) || 0 })
              }
              className="bg-neutral-100 border-neutral-200"
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Label htmlFor="hot-temp">Warmwasser-Speichertemperatur (°C)</Label>
              <SourceLink sourceId={modelConstants.hotWaterStorageTemp.sourceId} />
            </div>
            <Input
              id="hot-temp"
              type="text"
              inputMode="numeric"
              value={String(scenarioAInputs.hotStorageTempC)}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "")
                if (raw === "") {
                  handleInputUpdate({ hotStorageTempC: 60 })
                  return
                }
                const n = parseInt(raw, 10)
                if (!Number.isNaN(n)) handleInputUpdate({ hotStorageTempC: Math.min(80, Math.max(40, n)) })
              }}
              className="bg-neutral-100 border-neutral-200"
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Label htmlFor="shower-share">Duschanteil am Warmwasser (%)</Label>
            <SourceLink sourceId={modelConstants.showerShareOfHotWater.sourceId} />
          </div>
          <Input
            id="shower-share"
            type="text"
            inputMode="numeric"
            value={String(Math.round(((scenarioAInputs.showerWarmWaterShareOfTotal ?? 0.85) * 100)))}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "")
              if (raw === "") {
                handleInputUpdate({ showerWarmWaterShareOfTotal: 0.85 })
                return
              }
              const pct = parseInt(raw, 10)
              if (!Number.isNaN(pct)) {
                const share = Math.min(100, Math.max(0, pct)) / 100
                handleInputUpdate({ showerWarmWaterShareOfTotal: share })
              }
            }}
            className="bg-neutral-100 border-neutral-200"
          />
        </div>
      </div>

      {/* Annahmen und Datenquellen — kompakt einklappbar */}
      <Collapsible
        title="Annahmen und Datenquellen"
        description="Alle im Modell verwendeten Annahmen, Konstanten und Quellen."
        defaultOpen={false}
      >
        <div className="space-y-5">
          {/* Duschtemperaturen */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Duschtemperaturen</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kühl:</span>
                <span className="text-muted-foreground">{modelConstants.showerTemperatures.cool.value} {modelConstants.showerTemperatures.cool.unit}</span>
                <SourceLink sourceId={modelConstants.showerTemperatures.cool.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Normal:</span>
                <span className="text-muted-foreground">{modelConstants.showerTemperatures.normal.value} {modelConstants.showerTemperatures.normal.unit}</span>
                <SourceLink sourceId={modelConstants.showerTemperatures.normal.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Warm:</span>
                <span className="text-muted-foreground">{modelConstants.showerTemperatures.warm.value} {modelConstants.showerTemperatures.warm.unit}</span>
                <SourceLink sourceId={modelConstants.showerTemperatures.warm.sourceId} />
              </div>
            </div>
          </div>

          {/* Durchflussraten */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Durchflussraten</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Standard-Duschkopf:</span>
                <span className="text-muted-foreground">{modelConstants.flowRateNormal.value} {modelConstants.flowRateNormal.unit}</span>
                <SourceLink sourceId={modelConstants.flowRateNormal.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Sparduschkopf:</span>
                <span className="text-muted-foreground">{modelConstants.flowRateSaving.value} {modelConstants.flowRateSaving.unit}</span>
                <SourceLink sourceId={modelConstants.flowRateSaving.sourceId} />
              </div>
            </div>
          </div>

          {/* Wassertemperaturen */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Wassertemperaturen</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kaltwasser-Zulauf:</span>
                <span className="text-muted-foreground">{modelConstants.coldWaterInletTemp.value} {modelConstants.coldWaterInletTemp.unit}</span>
                <span className="text-xs text-muted-foreground">({modelConstants.coldWaterInletTemp.note})</span>
                <SourceLink sourceId={modelConstants.coldWaterInletTemp.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Warmwasser-Speicher:</span>
                <span className="text-muted-foreground">{modelConstants.hotWaterStorageTemp.value} {modelConstants.hotWaterStorageTemp.unit}</span>
                <span className="text-xs text-muted-foreground">({modelConstants.hotWaterStorageTemp.note})</span>
                <SourceLink sourceId={modelConstants.hotWaterStorageTemp.sourceId} />
              </div>
            </div>
          </div>

          {/* Warmwasser */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Warmwasser</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Duschanteil am Warmwasser:</span>
                <span className="text-muted-foreground">{Math.round(modelConstants.showerShareOfHotWater.value * 100)}%</span>
                <SourceLink sourceId={modelConstants.showerShareOfHotWater.sourceId} />
              </div>
              <p className="text-xs text-muted-foreground">
                85% des Warmwassers entfällt auf Duschen/Baden; 15% auf Händewaschen (nicht verhaltensänderbar).
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Energiekosten:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.warmWater.ENERGY_COST_PER_KWH_EUR} €/kWh
                  {bill.costs.warmWater?.annualEurTotal ? " (geschätzt)" : " (Standardannahme)"}
                </span>
              </div>
            </div>
          </div>

          {/* Kaltwasser */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Kaltwasser</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kosten pro m³:</span>
                <span className="text-muted-foreground">
                  {savings.assumptions.coldWater.COST_PER_M3_EUR} €
                  {bill.costs.coldWater?.annualEurTotal && bill.costs.coldWater?.volumeM3
                    ? " (aus Abrechnung)"
                    : " (Standardannahme)"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Kaltwasser-Anteil am Duschen:</span>
                <span className="text-muted-foreground">{savings.assumptions.coldWater.COLD_WATER_SHARE_OF_SHOWER * 100}%</span>
              </div>
            </div>
          </div>

          {/* Heizung */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Heizung</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Variabler Anteil:</span>
                <span className="text-muted-foreground">
                  {savings.breakdown.heating.assumptions.variableShare
                    ? `${(savings.breakdown.heating.assumptions.variableShare * 100).toFixed(0)}%`
                    : "60%"}
                  {savings.breakdown.heating.assumptions.source === "bill" ? " (aus Abrechnung)" : " (Standardannahme)"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Einsparung pro Grad:</span>
                <span className="text-muted-foreground">{savings.assumptions.heating.SAVINGS_PER_DEGREE_PERCENT * 100}%</span>
                <SourceLink sourceId={modelConstants.heatingSavingsPerDegree.sourceId} />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-medium">Grundkosten-Anteil:</span>
                <span className="text-muted-foreground">{modelConstants.baseCostRatio.value * 100}%</span>
                <span className="text-xs text-muted-foreground">({modelConstants.baseCostRatio.note})</span>
                <SourceLink sourceId={modelConstants.baseCostRatio.sourceId} />
              </div>
            </div>
          </div>

          {/* Modellannahmen */}
          <div className="space-y-1.5">
            <h4 className="text-sm font-semibold">Modellannahmen</h4>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {modelAssumptions.map((a) => (
                <li key={a.id} className="flex gap-2">
                  <span className="text-neutral-400 select-none">•</span>
                  <span>{a.descriptionDe}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t">
            <p className="text-xs text-muted-foreground">
              Hinweis: Die Berechnungen basieren auf Schätzungen und können je nach individueller Situation variieren.
            </p>
          </div>
        </div>
      </Collapsible>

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
