"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { PanelCard, PanelCardContent, PanelCardHeader, PanelCardTitle } from "./PanelCard"
import { CostStatement } from "@/lib/schema"
import { formatEur, formatMonthEur } from "@/lib/format"
import { cn } from "@/lib/utils"

interface BreakdownListProps {
  costStatement: CostStatement
  viewMode: "yearly" | "monthly"
}

export function BreakdownList({ costStatement, viewMode }: BreakdownListProps) {
  const sections = costStatement.sections ?? []
  const formatEurValue = (annualEur: number | null | undefined) => {
    if (annualEur === null || annualEur === undefined) return "—"
    return viewMode === "monthly" ? formatMonthEur(annualEur / 12) : formatEur(annualEur)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-neutral-900">Detaillierte Kostenaufstellung</h2>
      <ul className="space-y-3" role="list">
        {sections.map((section, sectionIndex) => (
          <BreakdownSection
            key={sectionIndex}
            title={section.title}
            items={section.items}
            formatEurValue={formatEurValue}
          />
        ))}
      </ul>
    </div>
  )
}

interface BreakdownSectionProps {
  title: string
  items: { label: string; totalCostEur: number | null; unitShareEur: number | null }[]
  formatEurValue: (eur: number | null | undefined) => string
}

function BreakdownSection({ title, items, formatEurValue }: BreakdownSectionProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <li>
      <PanelCard className="overflow-hidden transition-shadow duration-150 ease-out hover:shadow-md">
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
          </PanelCardContent>
        )}
      </PanelCard>
    </li>
  )
}
