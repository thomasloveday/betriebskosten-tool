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
  /** When true, do not render the sections accordion (e.g. when using BreakdownList for sections). */
  hideSections?: boolean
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
  hideSections = false,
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
      {!hideSections && sections.length > 0 && (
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

    </div>
  )
}
