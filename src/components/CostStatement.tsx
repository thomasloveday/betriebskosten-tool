"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { CostStatement as CostStatementType, CategoryType, EnergyBreakdown, CostAllocation } from "@/lib/schema"
import { formatEur, formatMonthEur } from "@/lib/format"
import { CostBreakdownVisual } from "@/components/CostBreakdownVisual"

interface CostStatementProps {
  costStatement: CostStatementType
  buildingAreaM2Total?: number | null
  unitAreaM2?: number | null
  viewMode?: "yearly" | "monthly"
  energyBreakdown?: EnergyBreakdown | null
  costAllocation?: CostAllocation | null
}

const categoryLabels: Record<CategoryType, string> = {
  KALTE_BK: "Kalte Betriebskosten",
  HEIZKOSTEN: "Heizkosten",
  WASSERKOSTEN: "Wasserkosten",
  KABELGEBUEHREN: "Kabelgebühren",
}

export function CostStatementComponent({
  costStatement,
  buildingAreaM2Total,
  unitAreaM2,
  viewMode = "yearly",
  energyBreakdown,
  costAllocation,
}: CostStatementProps) {
  const { sections = [], categoryTotals = [] } = costStatement

  // Helper to format EUR based on view mode
  const formatEurValue = (annualEur: number | null | undefined) => {
    if (annualEur === null || annualEur === undefined) return "—"
    return viewMode === "monthly" ? formatMonthEur(annualEur / 12) : formatEur(annualEur)
  }

  return (
    <div className="space-y-6">
      {/* Detaillierte Kostenaufstellung - Sonstige Betriebskosten */}
      {sections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Detaillierte Kostenaufstellung (Sonstige Betriebskosten)</CardTitle>
            <CardDescription>
              Einzelne Positionen der sonstigen Betriebskosten im Detail
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Bemessung info */}
            {(buildingAreaM2Total || unitAreaM2) && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <div className="flex flex-wrap gap-4">
                  {buildingAreaM2Total && (
                    <span>
                      <span className="font-medium">Gesamtfläche:</span>{" "}
                      {buildingAreaM2Total.toLocaleString("de-DE", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      m²
                    </span>
                  )}
                  {unitAreaM2 && (
                    <span>
                      <span className="font-medium">Wohnfläche:</span>{" "}
                      {unitAreaM2.toLocaleString("de-DE", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      m²
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sections accordion */}
            <Accordion type="multiple">
              {sections.map((section, sectionIndex) => (
                <AccordionItem key={sectionIndex} value={`section-${sectionIndex}`}>
                  <AccordionTrigger>{section.title}</AccordionTrigger>
                  <AccordionContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-2 font-semibold">
                              Kostenart
                            </th>
                            <th className="text-right py-2 px-2 font-semibold tabular-nums">
                              Gesamtkosten
                            </th>
                            <th className="text-right py-2 px-2 font-semibold tabular-nums">
                              Ihr Anteil
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {section.items.map((item, itemIndex) => (
                            <tr key={itemIndex} className="border-b last:border-0">
                              <td className="py-2 px-2">{item.label}</td>
                              <td className="text-right py-2 px-2 tabular-nums">
                                {formatEurValue(item.totalCostEur)}
                              </td>
                              <td className="text-right py-2 px-2 tabular-nums">
                                {formatEurValue(item.unitShareEur)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      {/* Category totals with visual bars - Separate section */}
      {categoryTotals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Kosten vs. Vorauszahlungen nach Kategorie</CardTitle>
            <CardDescription>
              Vergleich der gebuchten Kosten mit den gezahlten Vorauszahlungen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              {categoryTotals.map((total, index) => {
                const costEur = total.annualCostEur ?? 0
                const prepaymentEur = total.annualPrepaymentEur ?? 0
                const maxEur = Math.max(costEur, prepaymentEur)
                const costPercent = maxEur > 0 ? (costEur / maxEur) * 100 : 0
                const prepaymentPercent =
                  maxEur > 0 ? (prepaymentEur / maxEur) * 100 : 0

                return (
                  <Card key={index}>
                    <CardContent className="p-4 space-y-3">
                      <h4 className="font-semibold">
                        {categoryLabels[total.category] || total.category}
                      </h4>
                      
                      {/* Visual comparison bars */}
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Kosten</span>
                            <span className="tabular-nums">
                              {formatEurValue(costEur > 0 ? costEur : null)}
                            </span>
                          </div>
                          {costEur > 0 && (
                            <div className="h-3 w-full rounded-full bg-secondary overflow-hidden">
                              <div
                                className="h-full bg-blue-500 transition-all"
                                style={{ width: `${Math.min(costPercent, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Vorauszahlung</span>
                            <span className="tabular-nums">
                              {formatEurValue(prepaymentEur > 0 ? prepaymentEur : null)}
                            </span>
                          </div>
                          {prepaymentEur > 0 && (
                            <div className="h-3 w-full rounded-full bg-secondary overflow-hidden">
                              <div
                                className="h-full bg-gray-400 transition-all"
                                style={{ width: `${Math.min(prepaymentPercent, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Saldo */}
                      {total.balanceEur !== null &&
                        total.balanceEur !== undefined && (
                          <div className="pt-2 border-t flex justify-between items-center">
                            <span className="text-sm font-medium">Saldo:</span>
                            <span
                              className={`text-lg font-semibold tabular-nums ${
                                total.balanceEur > 0
                                  ? "text-green-600"
                                  : total.balanceEur < 0
                                  ? "text-red-600"
                                  : ""
                              }`}
                            >
                              {formatEurValue(total.balanceEur)}
                            </span>
                          </div>
                        )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Visual breakdown of costs */}
      {energyBreakdown && (
        <CostBreakdownVisual
          energyBreakdown={energyBreakdown}
          categoryTotals={categoryTotals}
          costAllocation={costAllocation}
          unitAreaM2={unitAreaM2}
          viewMode={viewMode}
        />
      )}

      {/* Grand totals with improved visual comparison */}
      {(costStatement.grandTotalAnnualCostEur !== null ||
        costStatement.grandTotalAnnualPrepaymentEur !== null ||
        costStatement.grandBalanceEur !== null) && (
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="rounded-lg border-2 p-6 bg-gradient-to-br from-muted to-muted/50">
            <h3 className="text-xl font-semibold mb-6">Gesamtsumme</h3>
            
            {/* Improved comparison visualization */}
            {(() => {
              const costEur = costStatement.grandTotalAnnualCostEur ?? 0
              const prepaymentEur = costStatement.grandTotalAnnualPrepaymentEur ?? 0
              const balanceEur = costStatement.grandBalanceEur ?? 0
              const maxEur = Math.max(costEur, prepaymentEur, 1)
              
              return (
                <div className="space-y-6">
                  {/* Comparison: Kosten vs Vorauszahlungen - clearer visualization */}
                  <div className="space-y-4">
                    {/* Visual comparison chart */}
                    <div className="relative space-y-4">
                      {/* Gebuchte Kosten */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-sm bg-blue-600" />
                            <span className="text-sm font-medium">Gebuchte Kosten</span>
                          </div>
                          <span className="text-xl font-bold tabular-nums">
                            {formatEurValue(costEur > 0 ? costEur : null)}
                          </span>
                        </div>
                        {costEur > 0 && (
                          <div className="relative h-8 w-full rounded-md bg-blue-50 dark:bg-blue-950/30 border-2 border-blue-600 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 transition-all flex items-center justify-end pr-3"
                              style={{ width: `${(costEur / maxEur) * 100}%` }}
                            >
                              <span className="text-xs font-medium text-white tabular-nums">
                                {formatEurValue(costEur)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Gezahlte Vorauszahlungen */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-sm bg-orange-500" />
                            <span className="text-sm font-medium">Gezahlte Vorauszahlungen</span>
                          </div>
                          <span className="text-xl font-bold tabular-nums">
                            {formatEurValue(prepaymentEur > 0 ? prepaymentEur : null)}
                          </span>
                        </div>
                        {prepaymentEur > 0 && (
                          <div className="relative h-8 w-full rounded-md bg-orange-50 dark:bg-orange-950/30 border-2 border-orange-500 overflow-hidden">
                            <div
                              className="h-full bg-orange-500 transition-all flex items-center justify-end pr-3"
                              style={{ width: `${(prepaymentEur / maxEur) * 100}%` }}
                            >
                              <span className="text-xs font-medium text-white tabular-nums">
                                {formatEurValue(prepaymentEur)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Visual difference indicator */}
                      {costEur > 0 && prepaymentEur > 0 && (
                        <div className="pt-2 border-t flex items-center justify-between text-xs text-muted-foreground">
                          <span>Differenz:</span>
                          <span className={`font-semibold tabular-nums ${
                            prepaymentEur > costEur ? "text-green-600" : "text-red-600"
                          }`}>
                            {formatEurValue(Math.abs(prepaymentEur - costEur))}
                            {prepaymentEur > costEur ? " Guthaben" : " Nachzahlung"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Saldo - prominent display with visual balance indicator */}
                  {balanceEur !== null && balanceEur !== undefined && (
                    <div className="pt-4 border-t-2">
                      <div className="flex flex-col items-center space-y-4">
                        <div className="text-sm font-medium text-muted-foreground">
                          Saldo (Endbetrag)
                        </div>
                        
                        {/* Large saldo value */}
                        <div
                          className={`text-4xl font-bold tabular-nums ${
                            balanceEur > 0
                              ? "text-green-600 dark:text-green-500"
                              : balanceEur < 0
                              ? "text-red-600 dark:text-red-500"
                              : "text-foreground"
                          }`}
                        >
                          {formatEurValue(balanceEur)}
                        </div>

                        {/* Visual balance scale */}
                        {(() => {
                          const absBalance = Math.abs(balanceEur)
                          const scaleMax = Math.max(absBalance, costEur, prepaymentEur, 100)
                          const balancePercent = (absBalance / scaleMax) * 50 // Max 50% on each side
                          const isCredit = balanceEur > 0 // Positive Saldo = Guthaben (get money back)

                          return (
                            <div className="w-full max-w-md space-y-2">
                              {/* Balance scale with zero center line */}
                              <div className="relative h-8 w-full rounded-lg bg-secondary overflow-hidden">
                                {/* Center zero line */}
                                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-foreground/30 transform -translate-x-1/2 z-10" />
                                
                                {/* Credit side (left, green) - Guthaben */}
                                {isCredit && (
                                  <div
                                    className="absolute left-1/2 top-0 bottom-0 bg-green-500/80 transition-all"
                                    style={{
                                      width: `${balancePercent}%`,
                                      transform: "translateX(-100%)",
                                    }}
                                  />
                                )}
                                
                                {/* Debit side (right, red) - Nachzahlung */}
                                {!isCredit && balanceEur < 0 && (
                                  <div
                                    className="absolute left-1/2 top-0 bottom-0 bg-red-500/80 transition-all"
                                    style={{
                                      width: `${balancePercent}%`,
                                    }}
                                  />
                                )}

                                {/* Zero marker */}
                                {balanceEur === 0 && (
                                  <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                    <div className="h-2 w-2 rounded-full bg-foreground/60" />
                                  </div>
                                )}

                                {/* Labels */}
                                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground">
                                  Guthaben
                                </div>
                                <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground">
                                  Nachzahlung
                                </div>
                              </div>

                              {/* Status text */}
                              <p className="text-xs text-center text-muted-foreground">
                                {isCredit
                                  ? "Guthaben (Rückerstattung)"
                                  : balanceEur < 0
                                  ? "Nachzahlung erforderlich"
                                  : "Ausgeglichen"}
                              </p>
                            </div>
                          )
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
