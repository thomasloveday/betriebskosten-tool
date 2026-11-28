"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { KpiTile } from "@/components/KpiTile"
import { CostCard } from "@/components/CostCard"
import { SplitBar } from "@/components/SplitBar"
import { CostOverviewCards } from "@/components/CostOverviewCards"
import { DonutChartCard } from "@/components/dashboard/DonutChartCard"
import { TopCostsCard } from "@/components/dashboard/TopCostsCard"
import { VariabelVsFixCard } from "@/components/dashboard/VariabelVsFixCard"
import { StatCard } from "@/components/dashboard/StatCard"
import { PageHeader } from "@/components/dashboard/PageHeader"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { BreakdownList } from "@/components/dashboard/BreakdownList"
import { CostStatementComponent } from "@/components/CostStatement"
import { billStore } from "@/lib/store"
import {
  getColdWaterComparisons,
  getWarmWaterComparisons,
  getHeatingComparisons,
} from "@/lib/consumptionContext"
import { Bill } from "@/lib/schema"
import { formatEur, formatMonthEur, formatDateRange, formatDate } from "@/lib/format"

export default function BillPage() {
  const router = useRouter()
  const [bill, setBill] = useState<Bill | null>(null)
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly")
  const [showLoadingFallback, setShowLoadingFallback] = useState(false)

  const loadBill = () => {
    const storedBill = billStore.getBill()
    if (!storedBill) {
      return false
    }
    setBill(storedBill)
    return true
  }

  useEffect(() => {
    if (loadBill()) return
    const t = setTimeout(() => {
      if (loadBill()) return
      router.push("/")
    }, 100)
    return () => clearTimeout(t)
  }, [router])

  useEffect(() => {
    if (bill) return
    const fallbackTimer = setTimeout(() => setShowLoadingFallback(true), 1200)
    return () => clearTimeout(fallbackTimer)
  }, [bill])

  if (!bill) {
    if (showLoadingFallback) {
      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-6 py-12">
          <p className="text-sm text-neutral-600">
            Keine Abrechnung geladen. Demo laden oder zur Startseite.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="default"
              onClick={async () => {
                await billStore.loadDemoBill()
                if (billStore.getBill()) loadBill()
              }}
            >
              Demo laden
            </Button>
            <Button variant="outline" onClick={() => router.push("/")}>
              Zur Startseite
            </Button>
          </div>
        </div>
      )
    }
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Lade Abrechnung...</p>
      </div>
    )
  }

  const { meta, costs, attachments } = bill
  const costStatement = attachments?.costStatement
  const energy = attachments?.energyBreakdown

  // Use billing period dates if available, fallback to period dates
  const billingPeriodStart = meta.billingPeriodStart || meta.periodStart
  const billingPeriodEnd = meta.billingPeriodEnd || meta.periodEnd

  // Calculate monthly equivalent
  const monthlyEur =
    costs.totalAnnualEur !== null && costs.totalAnnualEur !== undefined
      ? costs.totalAnnualEur / 12
      : null

  // Determine if heating has variable component (for influence type)
  const heatingHasVariable =
    costs.heating.annualEurVariable !== null &&
    costs.heating.annualEurVariable !== undefined &&
    costs.heating.annualEurVariable > 0

  // If costStatement exists, show detailed view; otherwise show simplified view
  const hasDetailedBreakdown = !!costStatement

  // Kostenverteilung donut + Größte Kostenblöcke (fixed order: Heizung, Warmwasser, Kaltwasser, Sonstige)
  const heizungForChart = costs.heating.annualEurTotal ?? 0
  const warmwasserForChart = costs.warmWater?.annualEurTotal ?? 0
  const kaltwasserForChart = costs.coldWater?.annualEurTotal ?? 0
  const sonstigeForChart = costs.otherOperatingCostsAnnualEur ?? 0
  const totalForCharts =
    heizungForChart + warmwasserForChart + kaltwasserForChart + sonstigeForChart
  const DONUT_COLORS = ["stroke-amber-400", "stroke-orange-400", "stroke-sky-400", "stroke-slate-400"]
  const SEGMENT_BG_COLORS = ["bg-amber-400", "bg-orange-400", "bg-sky-400", "bg-slate-400"]
  const donutSegments: { label: string; valueEur: number; percentage: number; color: string }[] = [
    { label: "Heizung", valueEur: heizungForChart, percentage: totalForCharts > 0 ? (heizungForChart / totalForCharts) * 100 : 0, color: DONUT_COLORS[0] },
    { label: "Warmwasser", valueEur: warmwasserForChart, percentage: totalForCharts > 0 ? (warmwasserForChart / totalForCharts) * 100 : 0, color: DONUT_COLORS[1] },
    { label: "Kaltwasser", valueEur: kaltwasserForChart, percentage: totalForCharts > 0 ? (kaltwasserForChart / totalForCharts) * 100 : 0, color: DONUT_COLORS[2] },
    { label: "Sonstige Betriebskosten", valueEur: sonstigeForChart, percentage: totalForCharts > 0 ? (sonstigeForChart / totalForCharts) * 100 : 0, color: DONUT_COLORS[3] },
  ]

  // Grundkosten / Verbrauchskosten for Heizung and Warmwasser (for Größte Kostenblöcke stacked bars)
  const costAllocationForTop = attachments?.costAllocation
  // HEIZKOSTEN category often includes Warmwasser — only use it for consumption context, not the stacked bar
  const heatingCategoryTotal =
    costStatement?.categoryTotals?.find((c) => c.category === "HEIZKOSTEN")
      ?.annualCostEur ?? costs.heating.annualEurTotal ?? 0
  // For the stacked bar, use the Heizung-only total so base+variable = bar width
  const heatingOnlyTotal = costs.heating.annualEurTotal ?? 0
  let heizungBaseEur = costs.heating.annualEurFixed ?? energy?.heating?.baseEur ?? null
  let heizungVarEur = costs.heating.annualEurVariable ?? energy?.heating?.variableEur ?? null
  if (costAllocationForTop?.heating && heatingOnlyTotal > 0) {
    const baseShare = costAllocationForTop.heating.baseSharePct ?? 50
    const variableShare = costAllocationForTop.heating.variableSharePct ?? 50
    heizungBaseEur = (heatingOnlyTotal * baseShare) / 100
    heizungVarEur = (heatingOnlyTotal * variableShare) / 100
  }
  const wwTotalForTop = costs.warmWater?.annualEurTotal ?? energy?.warmWater?.totalEur ?? 0
  let wwBaseEur = energy?.warmWater?.baseEur ?? null
  let wwVarEur = energy?.warmWater?.variableEur ?? null
  if (costAllocationForTop?.warmWater && wwTotalForTop > 0) {
    const baseShare = costAllocationForTop.warmWater.baseSharePct ?? 50
    const variableShare = costAllocationForTop.warmWater.variableSharePct ?? 50
    wwBaseEur = (wwTotalForTop * baseShare) / 100
    wwVarEur = (wwTotalForTop * variableShare) / 100
  }
  const topCostRows = donutSegments.map((s, i) => {
    const base: {
      label: string
      valueEur: number
      percentage: number
      colorClass: string
      baseEur?: number | null
      variableEur?: number | null
      consumptionContext?: ReturnType<typeof getColdWaterComparisons>
    } = {
      label: s.label,
      valueEur: s.valueEur,
      percentage: s.percentage,
      colorClass: SEGMENT_BG_COLORS[i % SEGMENT_BG_COLORS.length],
    }
    if (i === 0 && heizungBaseEur != null && heizungVarEur != null && s.valueEur > 0) {
      base.baseEur = heizungBaseEur
      base.variableEur = heizungVarEur
    }
    if (i === 1 && wwBaseEur != null && wwVarEur != null && s.valueEur > 0) {
      base.baseEur = wwBaseEur
      base.variableEur = wwVarEur
    }
    // Embed consumption context per row: Heizung (0, cost/m² incl. WW), Warmwasser (1), Kaltwasser (2)
    const livingAreaM2 = meta.unitAreaM2 ?? meta.livingAreaM2
    const warmWaterCostEur = costs.warmWater?.annualEurTotal ?? energy?.warmWater?.totalEur ?? 0
    if (i === 0 && heatingCategoryTotal > 0 && livingAreaM2 != null && livingAreaM2 > 0) {
      base.consumptionContext = getHeatingComparisons(heatingCategoryTotal, warmWaterCostEur, livingAreaM2)
    }
    if (i === 1 && energy?.warmWater?.consumptionM3 != null && energy.warmWater.consumptionM3 > 0) {
      base.consumptionContext = getWarmWaterComparisons(energy.warmWater.consumptionM3)
    }
    if (i === 2 && energy?.coldWater?.consumptionM3 != null && energy.coldWater.consumptionM3 > 0) {
      base.consumptionContext = getColdWaterComparisons(energy.coldWater.consumptionM3)
    }
    return base
  })

  const formatValueForCharts = (eur: number) =>
    viewMode === "yearly" ? formatEur(eur) : formatMonthEur(eur / 12)
  const chartTotalEur = totalForCharts
  const chartTotalLabel = viewMode === "yearly" ? "pro Jahr" : "pro Monat"

  // Variabel vs. Fix rows (percentages only): Heizung, Warmwasser, Kaltwasser
  const variabelVsFixRows: { label: string; basePct: number; variablePct: number; colorClass: string }[] = []
  const heatingTotalForVvF = costStatement?.categoryTotals?.find((c) => c.category === "HEIZKOSTEN")?.annualCostEur ?? costs.heating.annualEurTotal ?? 0
  if (heatingTotalForVvF > 0) {
    let hBase = costs.heating.annualEurFixed ?? energy?.heating?.baseEur ?? 0
    let hVar = costs.heating.annualEurVariable ?? energy?.heating?.variableEur ?? 0
    if (costAllocationForTop?.heating) {
      const baseShare = costAllocationForTop.heating.baseSharePct ?? 50
      const variableShare = costAllocationForTop.heating.variableSharePct ?? 50
      hBase = (heatingTotalForVvF * baseShare) / 100
      hVar = (heatingTotalForVvF * variableShare) / 100
    }
    variabelVsFixRows.push({
      label: "Heizung",
      basePct: (hBase / heatingTotalForVvF) * 100,
      variablePct: (hVar / heatingTotalForVvF) * 100,
      colorClass: "bg-amber-400",
    })
  }
  const wwTotalForVvF = costs.warmWater?.annualEurTotal ?? energy?.warmWater?.totalEur ?? 0
  if (wwTotalForVvF > 0) {
    let wBase = energy?.warmWater?.baseEur ?? 0
    let wVar = energy?.warmWater?.variableEur ?? 0
    if (costAllocationForTop?.warmWater) {
      const baseShare = costAllocationForTop.warmWater.baseSharePct ?? 50
      const variableShare = costAllocationForTop.warmWater.variableSharePct ?? 50
      wBase = (wwTotalForVvF * baseShare) / 100
      wVar = (wwTotalForVvF * variableShare) / 100
    }
    variabelVsFixRows.push({
      label: "Warmwasser",
      basePct: (wBase / wwTotalForVvF) * 100,
      variablePct: (wVar / wwTotalForVvF) * 100,
      colorClass: "bg-orange-400",
    })
  }
  const cwTotalForVvF = costs.coldWater?.annualEurTotal ?? 0
  if (cwTotalForVvF > 0) {
    // Meter rental and reading costs are allocated by area (fixed); the rest by volume.
    const bi = attachments?.buildingInputs
    const cwFixedEur =
      bi && bi.totalBuildingAreaM2 > 0
        ? (bi.apartmentAreaM2 / bi.totalBuildingAreaM2) *
          (bi.coldWaterMeterRentalBuildingEur + bi.coldWaterReadingCostsBuildingEur)
        : 0
    const cwFixedPct = Math.min(100, Math.max(0, (cwFixedEur / cwTotalForVvF) * 100))
    variabelVsFixRows.push({
      label: "Kaltwasser",
      basePct: cwFixedPct,
      variablePct: 100 - cwFixedPct,
      colorClass: "bg-sky-400",
    })
  }

  const formatEurValue = (eur: number | null | undefined) =>
    eur == null ? "—" : viewMode === "yearly" ? formatEur(eur) : formatMonthEur(eur / 12)
  const headerSubtitle =
    billingPeriodStart && billingPeriodEnd
      ? formatDateRange(billingPeriodStart, billingPeriodEnd) + (meta.usageDays ? ` • ${meta.usageDays} Nutzungstage` : "")
      : undefined

  return (
    <div className="min-h-screen bg-neutral-50/80">
      <div className="flex gap-0">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:max-w-6xl lg:px-8 lg:py-8">
          <div className="space-y-8">
            <PageHeader
              title="Abrechnung"
              subtitle={headerSubtitle}
              actions={
                <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white p-1">
                  <Button
                    variant={viewMode === "yearly" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("yearly")}
                    className="min-w-[80px] rounded-lg"
                  >
                    Pro Jahr
                  </Button>
                  <Button
                    variant={viewMode === "monthly" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("monthly")}
                    className="min-w-[80px] rounded-lg"
                  >
                    Pro Monat
                  </Button>
                </div>
              }
            />

            {/* KPI row: Gesamtkosten, Heizung, Warmwasser, Kaltwasser */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label={viewMode === "yearly" ? "Gesamtkosten (jährlich)" : "Gesamtkosten (Monat)"}
                value={formatEurValue(costs.totalAnnualEur)}
                description={viewMode === "yearly" ? "Gesamtbetrag pro Jahr" : "Durchschnittlicher Monatsbetrag"}
              />
              <StatCard
                label="Heizung"
                value={formatEurValue(costs.heating.annualEurTotal)}
                description={viewMode === "yearly" ? "pro Jahr" : "pro Monat"}
              />
              <StatCard
                label="Warmwasser"
                value={formatEurValue(costs.warmWater?.annualEurTotal)}
                description={viewMode === "yearly" ? "pro Jahr" : "pro Monat"}
              />
              <StatCard
                label="Kaltwasser"
                value={formatEurValue(costs.coldWater?.annualEurTotal)}
                description={viewMode === "yearly" ? "pro Jahr" : "pro Monat"}
              />
            </div>

            {/* Hero: Donut (2/3) + right column Variabel vs. Fix; then Größte Kostenblöcke full width */}
            {totalForCharts > 0 && (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <DonutChartCard
                    title="Kostenverteilung"
                    totalLabel={chartTotalLabel}
                    totalEur={chartTotalEur}
                    segments={donutSegments}
                    viewMode={viewMode}
                    formatValue={formatValueForCharts}
                  />
                </div>
                <div className="flex flex-col gap-6">
                  {variabelVsFixRows.length > 0 && (
                    <VariabelVsFixCard title="Variabel vs. Fix" rows={variabelVsFixRows} />
                  )}
                </div>
                <div className="lg:col-span-3">
                  <TopCostsCard
                    title="Größte Kostenblöcke"
                    rows={topCostRows}
                    formatValue={formatValueForCharts}
                  />
                </div>
              </div>
            )}

            {/* Detailed breakdown */}
            {hasDetailedBreakdown && costStatement ? (
              <>
                {costStatement.sections && costStatement.sections.length > 0 && (
                  <BreakdownList
                    costStatement={costStatement}
                    viewMode={viewMode}
                    livingAreaM2={meta.unitAreaM2 ?? meta.livingAreaM2}
                  />
                )}
                <CostStatementComponent
                  costStatement={costStatement}
                  buildingAreaM2Total={meta.buildingAreaM2Total}
                  unitAreaM2={meta.unitAreaM2}
                  viewMode={viewMode}
                  energyBreakdown={energy ?? null}
                  costAllocation={attachments?.costAllocation ?? null}
                  hideSections={!!(costStatement.sections && costStatement.sections.length > 0)}
                />
              </>
            ) : (
              // Simplified view (fallback when no detailed breakdown)
              <>
                <Card>
                  <CardContent className="p-6">
                    <p className="text-sm text-muted-foreground mb-4">
                      Detaillierte Kostenaufstellung nicht verfügbar. Bitte nutze die
                      Korrektur-Funktion unten, um Werte manuell zu ergänzen.
                    </p>
                  </CardContent>
                </Card>

                {/* Visual Overview - Cards */}
                <CostOverviewCards bill={bill} viewMode={viewMode} />

                {/* Cost Overview and Split Visualization */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Cost Cards */}
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold">Deine Kosten auf einen Blick</h2>

                    <div className="space-y-4">
                      {/* Heizung */}
                      <CostCard
                        title="Heizung"
                        annualEur={costs.heating.annualEurTotal}
                        influenceType={heatingHasVariable ? "teilweise" : "fix"}
                        tooltipText={
                          heatingHasVariable
                            ? "Ein Teil wird nach Verbrauch verteilt, ein Teil nach Fläche. Sparen wirkt nur auf den Verbrauchsanteil."
                            : undefined
                        }
                        viewMode={viewMode}
                      />

                      {/* Warmwasser */}
                      {costs.warmWater && (
                        <CostCard
                          title="Warmwasser"
                          annualEur={costs.warmWater.annualEurTotal}
                          influenceType="beeinflussbar"
                          viewMode={viewMode}
                        />
                      )}

                      {/* Kaltwasser */}
                      {costs.coldWater && (
                        <CostCard
                          title="Kaltwasser"
                          annualEur={costs.coldWater.annualEurTotal}
                          influenceType="beeinflussbar"
                          viewMode={viewMode}
                        />
                      )}

                      {/* Sonstige Betriebskosten */}
                      {costs.otherOperatingCostsAnnualEur !== null &&
                        costs.otherOperatingCostsAnnualEur !== undefined && (
                          <CostCard
                            title="Sonstige Betriebskosten"
                            annualEur={costs.otherOperatingCostsAnnualEur}
                            influenceType="fix"
                            viewMode={viewMode}
                          />
                      )}
                    </div>
                  </div>

                  {/* Split Visualization */}
                  <div className="space-y-4">
                    <h2 className="text-2xl font-semibold">
                      Warum Sparen nicht immer proportional wirkt
                    </h2>
                    <SplitBar
                      variableEur={costs.heating.annualEurVariable}
                      fixedEur={costs.heating.annualEurFixed}
                      totalEur={costs.heating.annualEurTotal}
                      variableShare={costs.heating.variableShare}
                      viewMode={viewMode}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* CTA to Calculator */}
          <div className="mt-10 flex justify-end">
            <Button asChild size="lg" className="rounded-xl">
              <Link href="/calculator">Sparpotenzial berechnen</Link>
            </Button>
          </div>
        </main>
      </div>
    </div>
  )
}
