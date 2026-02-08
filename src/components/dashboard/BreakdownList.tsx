"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "./PanelCard"
import { SourceLink } from "@/components/SourceLink"
import { CostStatement } from "@/lib/schema"
import { formatEur, formatMonthEur } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getMieterbundAvgEurPerM2Month } from "@/lib/consumptionContext"

/** Format EUR/m² value for display (monthly or yearly) */
function formatEurPerM2(eurPerM2Month: number, viewMode: "yearly" | "monthly"): string {
  const v = viewMode === "yearly" ? eurPerM2Month * 12 : eurPerM2Month
  return `${v.toFixed(2).replace(".", ",")} €/m²`
}

interface BreakdownListProps {
  costStatement: CostStatement
  viewMode: "yearly" | "monthly"
  livingAreaM2?: number | null
}

export function BreakdownList({ costStatement, viewMode, livingAreaM2 }: BreakdownListProps) {
  const sections = costStatement.sections ?? []
  const formatEurValue = (annualEur: number | null | undefined) => {
    if (annualEur === null || annualEur === undefined) return "—"
    return viewMode === "monthly" ? formatMonthEur(annualEur / 12) : formatEur(annualEur)
  }

  // Merge all sections into one combined "Sonstige Betriebskosten" section
  // Items from Aufzug, Müllbeseitigung, Hauswart etc. get folded in
  const allItems: { label: string; totalCostEur: number | null; unitShareEur: number | null }[] = []
  for (const section of sections) {
    if (/sonstige/i.test(section.title)) {
      // Sonstige items go in as-is
      allItems.push(...(section.items ?? []))
    } else {
      // Other sections: flatten their items, prefixing with section title if multiple items
      const sectionItems = section.items ?? []
      if (sectionItems.length === 1) {
        // Single item — use section title as label for clarity
        allItems.push({ ...sectionItems[0], label: section.title.replace(/^Kosten\s+(der\s+)?/i, "") })
      } else {
        for (const item of sectionItems) {
          allItems.push(item)
        }
      }
    }
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3" role="list">
        <BreakdownSection
          title="Sonstige Betriebskosten"
          items={allItems}
          formatEurValue={formatEurValue}
          viewMode={viewMode}
          initialOpen={true}
          livingAreaM2={livingAreaM2}
          isSonstigeSection={true}
        />
      </ul>
    </div>
  )
}

interface BreakdownSectionProps {
  title: string
  items: { label: string; totalCostEur: number | null; unitShareEur: number | null }[]
  formatEurValue: (eur: number | null | undefined) => string
  viewMode: "yearly" | "monthly"
  initialOpen?: boolean
  livingAreaM2?: number | null
  isSonstigeSection?: boolean
}

function BreakdownSection({ title, items, formatEurValue, viewMode, initialOpen, livingAreaM2, isSonstigeSection }: BreakdownSectionProps) {
  const [isOpen, setIsOpen] = React.useState(initialOpen ?? false)
  const showComparisons = isSonstigeSection && livingAreaM2 != null && livingAreaM2 > 0
  const alwaysVisible = isSonstigeSection

  const tableContent = showComparisons ? (
    <>
      <div className="grid grid-cols-[1fr_auto_auto_auto] items-end gap-x-3 border-b border-neutral-200 pb-2 mb-1">
        <span className="text-xs font-medium text-neutral-500">Position</span>
        <span className="text-xs font-medium text-neutral-500 text-right min-w-[72px]">Kosten</span>
        <span className="text-xs font-medium text-neutral-500 text-right min-w-[80px]">
          {viewMode === "yearly" ? "€/m²/Jahr" : "€/m²/Mon"}
        </span>
        <span className="text-xs font-medium text-neutral-500 text-right min-w-[80px]">Ø DE</span>
      </div>
      <ul className="divide-y divide-neutral-100" role="list">
        {items.map((item, itemIndex) => {
          const itemEur = item.unitShareEur ?? item.totalCostEur ?? 0
          const userEurPerM2Month = livingAreaM2! > 0 ? itemEur / 12 / livingAreaM2! : null
          const avgEurPerM2Month = getMieterbundAvgEurPerM2Month(item.label)
          return (
            <li
              key={itemIndex}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 py-2.5 transition-colors hover:bg-neutral-50/50 rounded px-1 -mx-1"
            >
              <span className="text-sm text-neutral-700 truncate">{item.label}</span>
              <span className="text-sm font-medium tabular-nums text-neutral-900 text-right min-w-[72px]">
                {formatEurValue(item.unitShareEur ?? item.totalCostEur)}
              </span>
              <span
                className={cn(
                  "text-xs tabular-nums text-right min-w-[80px]",
                  avgEurPerM2Month != null && userEurPerM2Month != null
                    ? userEurPerM2Month > avgEurPerM2Month * 1.2
                      ? "text-red-600 font-medium"
                      : userEurPerM2Month < avgEurPerM2Month * 0.8
                        ? "text-emerald-600 font-medium"
                        : "text-neutral-500"
                    : "text-neutral-500"
                )}
              >
                {userEurPerM2Month != null ? formatEurPerM2(userEurPerM2Month, viewMode) : "—"}
              </span>
              <span className="text-xs tabular-nums text-neutral-500 text-right min-w-[80px]">
                {avgEurPerM2Month != null ? formatEurPerM2(avgEurPerM2Month, viewMode) : "—"}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 pt-2 border-t border-neutral-100 text-xs text-muted-foreground">
        Ø DE: Deutscher Mieterbund, Betriebskostenspiegel 2024.{" "}
        <SourceLink sourceId="mieterbund-betriebskostenspiegel-2024" className="inline-flex" />
      </p>
    </>
  ) : (
    <ul className="divide-y divide-neutral-100" role="list">
      {items.map((item, itemIndex) => (
        <li
          key={itemIndex}
          className="flex items-center justify-between gap-4 py-3 first:pt-0 transition-colors hover:bg-neutral-50/50 rounded px-1 -mx-1"
        >
          <span className="text-sm text-neutral-700">{item.label}</span>
          <span className="text-sm font-medium tabular-nums text-neutral-900">
            {formatEurValue(item.unitShareEur ?? item.totalCostEur)}
          </span>
        </li>
      ))}
    </ul>
  )

  return (
    <li>
      <PanelCard className="overflow-hidden transition-shadow duration-150 ease-out hover:shadow-md">
        {alwaysVisible ? (
          <>
            <PanelCardHeader>
              <PanelCardTitle className="text-base font-semibold">{title}</PanelCardTitle>
            </PanelCardHeader>
            <PanelCardContent className="pt-0">{tableContent}</PanelCardContent>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="flex w-full items-center justify-between gap-3 p-5 text-left transition-colors hover:bg-neutral-50/80"
            >
              <PanelCardTitle className="mb-0 text-base font-semibold">{title}</PanelCardTitle>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-200 ease-out",
                  isOpen && "rotate-180"
                )}
                aria-hidden
              />
            </button>
            {isOpen && (
              <PanelCardContent className="border-t border-neutral-100 pt-0">
                {tableContent}
              </PanelCardContent>
            )}
          </>
        )}
      </PanelCard>
    </li>
  )
}
