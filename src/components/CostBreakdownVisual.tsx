"use client"

import { EnergyBreakdown, CostStatement, CostAllocation } from "@/lib/schema"
import { CostAllocationDisplay } from "@/components/CostAllocationDisplay"

interface CostBreakdownVisualProps {
  energyBreakdown: EnergyBreakdown
  categoryTotals: CostStatement["categoryTotals"]
  costAllocation?: CostAllocation | null
  unitAreaM2?: number | null
  viewMode?: "yearly" | "monthly"
}

/**
 * CostBreakdownVisual component.
 * Note: The Heizkosten breakdown is now shown in the overview section (below SplitBar).
 * This component only displays the cost allocation information.
 */
export function CostBreakdownVisual({
  energyBreakdown,
  categoryTotals = [],
  costAllocation,
  unitAreaM2,
  viewMode = "yearly",
}: CostBreakdownVisualProps) {
  // Early return if no energy breakdown data
  if (
    !energyBreakdown ||
    (!energyBreakdown.coldWater &&
      !energyBreakdown.warmWater &&
      !energyBreakdown.heating &&
      !energyBreakdown.ventilationHeat)
  ) {
    return null
  }

  // Don't show cost allocation here anymore - it's integrated into SplitBar
  // This component is kept for potential future use but returns null for now
  return null
}
