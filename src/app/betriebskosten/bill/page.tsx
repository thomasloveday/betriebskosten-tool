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
import { CostStatementComponent } from "@/components/CostStatement"
import { Collapsible } from "@/components/ui/collapsible"
import { BillEditForm } from "@/components/BillEditForm"
import { ConsumptionContext } from "@/components/ConsumptionContext"
import { billStore } from "@/lib/store"
import { Bill, PartialBill } from "@/lib/schema"
import { formatEur, formatMonthEur, formatDateRange, formatDate, formatPercent } from "@/lib/format"

export default function BillPage() {
  const router = useRouter()
  const [bill, setBill] = useState<Bill | null>(null)
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly")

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
    // No bill yet (e.g. after "Demo laden" – store may not be visible in same tick). Retry once.
    const t = setTimeout(() => {
      if (loadBill()) return
      router.push("/betriebskosten")
    }, 100)
    return () => clearTimeout(t)
  }, [router])

  const handleFormSubmit = (update: PartialBill) => {
    try {
      billStore.setBill(update)
      // Reload bill to update UI
      loadBill()
    } catch (error) {
      console.error("Error saving bill:", error)
      // Could show a toast/error message here
    }
  }

  if (!bill) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <h1 className="text-4xl font-bold">Abrechnung</h1>
          <p className="text-muted-foreground">
            Übersicht der Betriebskosten und Möglichkeit zur Korrektur der Werte.
          </p>
        </div>
        {/* Toggle for Yearly/Monthly view */}
        <div className="flex items-center gap-2 border rounded-lg p-1 bg-background">
          <Button
            variant={viewMode === "yearly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("yearly")}
            className="min-w-[80px]"
          >
            Pro Jahr
          </Button>
          <Button
            variant={viewMode === "monthly" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("monthly")}
            className="min-w-[80px]"
          >
            Pro Monat
          </Button>
        </div>
      </div>

      {/* Period info (without address/name) */}
      {(billingPeriodStart || meta.usageDays) && (
        <div className="text-sm text-muted-foreground">
          {billingPeriodStart && billingPeriodEnd && (
            <p>
              Abrechnungszeitraum: {formatDateRange(billingPeriodStart, billingPeriodEnd)}
              {meta.usageDays && ` • ${meta.usageDays} Nutzungstage`}
            </p>
          )}
        </div>
      )}

      {/* KPI Tiles: Gesamtkosten, Vorauszahlungen, Saldo (or fallback to old KPIs) */}
      {hasDetailedBreakdown && costStatement ? (
        <div className="grid gap-4 md:grid-cols-3">
          <KpiTile
            label={viewMode === "yearly" ? "Gesamtkosten (Jahr)" : "Gesamtkosten (Monat)"}
            value={
              costStatement.grandTotalAnnualCostEur !== null &&
              costStatement.grandTotalAnnualCostEur !== undefined
                ? viewMode === "yearly"
                  ? formatEur(costStatement.grandTotalAnnualCostEur)
                  : formatMonthEur(costStatement.grandTotalAnnualCostEur / 12)
                : viewMode === "yearly"
                ? formatEur(costs.totalAnnualEur)
                : formatMonthEur((costs.totalAnnualEur ?? 0) / 12)
            }
            description={viewMode === "yearly" ? "Gesamtbetrag pro Jahr" : "Durchschnittlicher Monatsbetrag"}
          />
          <KpiTile
            label={viewMode === "yearly" ? "Vorauszahlungen (Jahr)" : "Vorauszahlungen (Monat)"}
            value={
              costStatement.grandTotalAnnualPrepaymentEur !== null &&
              costStatement.grandTotalAnnualPrepaymentEur !== undefined
                ? viewMode === "yearly"
                  ? formatEur(costStatement.grandTotalAnnualPrepaymentEur)
                  : formatMonthEur(costStatement.grandTotalAnnualPrepaymentEur / 12)
                : "—"
            }
            description={viewMode === "yearly" ? "Gezahlte Vorauszahlungen (Jahr)" : "Durchschnittliche monatliche Vorauszahlung"}
          />
          <KpiTile
            label={viewMode === "yearly" ? "Saldo (Jahr)" : "Saldo (Monat)"}
            value={
              costStatement.grandBalanceEur !== null &&
              costStatement.grandBalanceEur !== undefined
                ? viewMode === "yearly"
                  ? formatEur(costStatement.grandBalanceEur)
                  : formatMonthEur(costStatement.grandBalanceEur / 12)
                : "—"
            }
            description={
              costStatement.grandBalanceEur !== null &&
              costStatement.grandBalanceEur !== undefined &&
              costStatement.grandBalanceEur > 0
                ? viewMode === "yearly" ? "Guthaben (Rückzahlung)" : "Guthaben pro Monat"
                : viewMode === "yearly" ? "Nachzahlung" : "Nachzahlung pro Monat"
            }
            valueColor={
              costStatement.grandBalanceEur !== null &&
              costStatement.grandBalanceEur !== undefined
                ? costStatement.grandBalanceEur > 0
                  ? "green"
                  : costStatement.grandBalanceEur < 0
                  ? "red"
                  : "default"
                : "default"
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <KpiTile
            label={viewMode === "yearly" ? "Jahresgesamt" : "Monatsdurchschnitt"}
            value={viewMode === "yearly" ? formatEur(costs.totalAnnualEur) : formatMonthEur(monthlyEur)}
            description={viewMode === "yearly" ? "Gesamtbetrag pro Jahr" : "Durchschnittlicher Monatsbetrag"}
          />
          <KpiTile
            label={viewMode === "yearly" ? "Pro Monat" : "Abrechnungszeitraum"}
            value={viewMode === "yearly" ? formatMonthEur(monthlyEur) : formatDateRange(meta.periodStart, meta.periodEnd)}
            description={viewMode === "yearly" ? "Durchschnittlicher Monatsbetrag" : meta.livingAreaM2 ? `${meta.livingAreaM2} m² Wohnfläche` : undefined}
          />
          <KpiTile
            label={viewMode === "yearly" ? "Abrechnungszeitraum" : ""}
            value={viewMode === "yearly" ? formatDateRange(meta.periodStart, meta.periodEnd) : ""}
            description={viewMode === "yearly" ? (meta.livingAreaM2 ? `${meta.livingAreaM2} m² Wohnfläche` : undefined) : undefined}
          />
        </div>
      )}

      {/* Overview at top - Visual components */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold">Überblick</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <CostOverviewCards bill={bill} costStatement={costStatement} viewMode={viewMode} />
          <div className="space-y-6">
            {heatingHasVariable && (() => {
              // Use HEIZKOSTEN category total if available, otherwise fallback to costs.heating
              const heatingCategory = costStatement?.categoryTotals?.find((c) => c.category === "HEIZKOSTEN")
              const heatingTotalForSplit = heatingCategory?.annualCostEur ?? costs.heating.annualEurTotal
              
              // Calculate 50/50 split if we have costAllocation, otherwise use existing split
              const costAllocation = attachments?.costAllocation
              let variableEur = costs.heating.annualEurVariable
              let fixedEur = costs.heating.annualEurFixed
              
              if (costAllocation?.heating && heatingTotalForSplit) {
                // Use 50/50 allocation from costAllocation
                const baseShare = costAllocation.heating.baseSharePct ?? 50
                const variableShare = costAllocation.heating.variableSharePct ?? 50
                variableEur = (heatingTotalForSplit * variableShare) / 100
                fixedEur = (heatingTotalForSplit * baseShare) / 100
              }

              return (
                <SplitBar
                  variableEur={variableEur}
                  fixedEur={fixedEur}
                  totalEur={heatingTotalForSplit}
                  variableShare={heatingTotalForSplit && heatingTotalForSplit > 0 ? (variableEur ?? 0) / heatingTotalForSplit : costs.heating.variableShare}
                  viewMode={viewMode}
                  baseAllocation={costAllocation?.heating?.baseAllocation}
                  variableAllocation={costAllocation?.heating?.variableAllocation}
                />
              )
            })()}
            
            {/* Heizkosten breakdown - show immediately below SplitBar if available */}
            {energy && attachments?.costStatement && (() => {
              const heatingCategory = attachments.costStatement.categoryTotals?.find((c) => c.category === "HEIZKOSTEN")
              if (!heatingCategory || !heatingCategory.annualCostEur || heatingCategory.annualCostEur <= 0) {
                return null
              }
              
              // Define specific variables to avoid union type narrowing issues
              const warm = energy.warmWater
              const heat = energy.heating
              
              const heatingComponents = []
              if (warm?.totalEur) {
                heatingComponents.push({
                  label: "Warmwasser",
                  amount: warm.totalEur,
                  color: "bg-blue-500",
                })
              }
              if (heat?.totalEur) {
                heatingComponents.push({
                  label: "Heizung",
                  amount: heat.totalEur,
                  color: "bg-orange-500",
                })
              }
              if (energy.ventilationHeat?.totalEur) {
                heatingComponents.push({
                  label: "Lüftungswärme",
                  amount: energy.ventilationHeat.totalEur,
                  color: "bg-purple-500",
                })
              }
              
              if (heatingComponents.length === 0) return null
              
              const heatingTotal = heatingCategory.annualCostEur
              const formatEurValue = (annualEur: number | null | undefined) => {
                if (annualEur === null || annualEur === undefined) return "—"
                return viewMode === "monthly" ? formatMonthEur(annualEur / 12) : formatEur(annualEur)
              }
              const calculateSegment = (amount: number, total: number) => {
                if (total === 0) return 0
                return (amount / total) * 100
              }
              
              // Helper to render component card with visual breakdown
              const renderComponentCard = (
                label: string,
                totalEur: number,
                percentage: number,
                color: string,
                baseEur?: number | null,
                variableEur?: number | null,
                consumption?: string | null,
                unitLabel?: string
              ) => {
                const hasBreakdown = (baseEur !== null && baseEur !== undefined) || (variableEur !== null && variableEur !== undefined)
                const basePercent = totalEur > 0 && baseEur ? (baseEur / totalEur) * 100 : 0
                const variablePercent = totalEur > 0 && variableEur ? (variableEur / totalEur) * 100 : 0

                return (
                  <div key={label} className="rounded-lg border-2 p-4 space-y-3 bg-card">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`h-5 w-5 rounded ${color}`} />
                        <div>
                          <h4 className="font-semibold text-base">{label}</h4>
                          <p className="text-xs text-muted-foreground">
                            {formatPercent(percentage / 100)} der Heizkosten
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold tabular-nums">{formatEurValue(totalEur)}</p>
                        <p className="text-xs text-muted-foreground">
                          {viewMode === "yearly" ? "pro Jahr" : "pro Monat"}
                        </p>
                      </div>
                    </div>

                    {/* Visual percentage bar */}
                    <div className="h-3 w-full rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full ${color} transition-all`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>

                    {/* Breakdown: Grundkosten / Verbrauchskosten */}
                    {hasBreakdown && (
                      <div className="pt-2 space-y-2 border-t">
                        <div className="text-xs font-medium text-muted-foreground mb-2">Aufteilung:</div>
                        <div className="space-y-2">
                          {baseEur !== null && baseEur !== undefined && baseEur > 0 && (
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">Grundkosten (nach Fläche):</span>
                                <span className="font-medium tabular-nums">{formatEurValue(baseEur)}</span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                <div
                                  className="h-full bg-gray-400"
                                  style={{ width: `${(baseEur / totalEur) * 100}%` }}
                                />
                              </div>
                            </div>
                          )}
                          {variableEur !== null && variableEur !== undefined && variableEur > 0 && (
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-muted-foreground">Verbrauchskosten:</span>
                                <span className="font-medium tabular-nums">{formatEurValue(variableEur)}</span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                                <div
                                  className="h-full bg-green-500"
                                  style={{ width: `${(variableEur / totalEur) * 100}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Consumption info */}
                    {consumption && (
                      <div className="pt-2 border-t text-xs text-muted-foreground">
                        <span className="font-medium">Verbrauch: </span>
                        <span className="tabular-nums">{consumption}</span>
                        {unitLabel && <span> {unitLabel}</span>}
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Zusammensetzung der Heizkosten</CardTitle>
                    <div className="text-sm text-muted-foreground">
                      Gesamt: <span className="font-semibold tabular-nums">{formatEurValue(heatingTotal)}</span>
                      {viewMode === "yearly" ? " pro Jahr" : " pro Monat"}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Overall visual bar showing proportions */}
                    <div className="space-y-2">
                      <div className="h-6 w-full rounded-lg bg-secondary overflow-hidden flex">
                        {heatingComponents.map((comp, idx) => {
                          const percentage = calculateSegment(comp.amount, heatingTotal)
                          return (
                            <div
                              key={idx}
                              className={`${comp.color} transition-all flex items-center justify-center`}
                              style={{ width: `${percentage}%` }}
                              title={`${comp.label}: ${formatEurValue(comp.amount)}`}
                            >
                              {percentage >= 12 && (
                                <span className="text-xs font-semibold text-white px-1">
                                  {formatPercent(percentage / 100)}
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Individual component cards */}
                    <div className="space-y-3 pt-2">
                      {heatingComponents.map((comp, idx) => {
                        const percentage = calculateSegment(comp.amount, heatingTotal)
                        
                        // Use specific variables for each component type to avoid union type issues
                        let consumption: string | null = null
                        let unitLabel: string | undefined
                        let baseEur: number | null | undefined
                        let variableEur: number | null | undefined
                        
                        if (comp.label === "Warmwasser") {
                          // Only read from warm for Warmwasser
                          if (warm?.consumptionM3 != null) {
                            consumption = warm.consumptionM3.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 })
                          }
                          unitLabel = "m³"
                          baseEur = warm?.baseEur
                          variableEur = warm?.variableEur
                        } else if (comp.label === "Heizung") {
                          // Only read from heat for Heizung
                          if (heat?.consumptionUnits != null) {
                            consumption = heat.consumptionUnits.toLocaleString("de-DE")
                          }
                          unitLabel = "Einheiten"
                          baseEur = heat?.baseEur
                          variableEur = heat?.variableEur
                        }

                        return renderComponentCard(
                          comp.label,
                          comp.amount,
                          percentage,
                          comp.color,
                          baseEur,
                          variableEur,
                          consumption ?? undefined,
                          unitLabel
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )
            })()}
          </div>
        </div>
        
        {/* Consumption context comparisons - show below overview section */}
        {energy && (() => {
          const warm = energy.warmWater
          const heat = energy.heating
          const cold = energy.coldWater
          
          // Only show if we have at least one consumption value
          const hasConsumption = 
            (cold?.consumptionM3 != null && cold.consumptionM3 > 0) ||
            (warm?.consumptionM3 != null && warm.consumptionM3 > 0) ||
            (heat?.consumptionUnits != null && heat.consumptionUnits > 0)
          
          if (!hasConsumption) return null
          
          return (
            <div className="space-y-3">
              {cold?.consumptionM3 != null && cold.consumptionM3 > 0 && (
                <ConsumptionContext
                  type="coldWater"
                  consumptionM3={cold.consumptionM3}
                />
              )}
              {warm?.consumptionM3 != null && warm.consumptionM3 > 0 && (
                <ConsumptionContext
                  type="warmWater"
                  consumptionM3={warm.consumptionM3}
                />
              )}
              {heat?.consumptionUnits != null && heat.consumptionUnits > 0 && (
                <ConsumptionContext
                  type="heating"
                  consumptionUnits={heat.consumptionUnits}
                  livingAreaM2={meta.livingAreaM2 ?? null}
                />
              )}
            </div>
          )
        })()}
      </div>

      {/* Detailed breakdown */}
      {hasDetailedBreakdown && costStatement ? (
        <CostStatementComponent
          costStatement={costStatement}
          buildingAreaM2Total={meta.buildingAreaM2Total}
          unitAreaM2={meta.unitAreaM2}
          viewMode={viewMode}
          energyBreakdown={energy ?? null}
          costAllocation={attachments?.costAllocation ?? null}
        />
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


      {/* Edit Section */}
      <Collapsible
        title="Werte prüfen und korrigieren"
        description="Falls etwas falsch erkannt wurde, kannst du es hier ändern."
      >
        <BillEditForm bill={bill} onSubmit={handleFormSubmit} />
      </Collapsible>

      {/* CTA to Calculator */}
      <div className="flex justify-end">
        <Button asChild size="lg">
          <Link href="/betriebskosten/calculator">Sparpotenzial berechnen</Link>
        </Button>
      </div>
    </div>
  )
}
