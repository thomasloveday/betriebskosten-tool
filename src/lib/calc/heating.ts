import { Bill } from "../schema"
import { HeatingInputs, ModuleSavings } from "./types"
import { HEATING_ASSUMPTIONS } from "./assumptions"

/**
 * Calculate heating savings from behavior changes.
 * 
 * CRITICAL: Savings apply ONLY to the variable share of heating costs.
 * Fixed costs (allocated by area) do not change with behavior.
 * 
 * Formula:
 * 1. Determine variable share from bill or assumption
 * 2. Calculate savings percentage from temperature reduction and ventilation
 * 3. Apply savings only to variable portion
 * 
 * @param inputs User behavior inputs
 * @param bill Bill data (must have heating data)
 * @returns Savings in EUR and assumptions used
 */
export function calcHeatingSavings(
  inputs: HeatingInputs,
  bill: Bill
): ModuleSavings {
  // Get variable share from bill or use assumption
  let variableShare: number
  let variableEur: number | undefined
  let source: string

  if (
    bill.costs.heating.variableShare !== null &&
    bill.costs.heating.variableShare !== undefined
  ) {
    variableShare = bill.costs.heating.variableShare
    source = "bill"
  } else if (
    bill.costs.heating.annualEurVariable !== null &&
    bill.costs.heating.annualEurVariable !== undefined &&
    bill.costs.heating.annualEurTotal > 0
  ) {
    // Calculate from variable EUR / total
    variableShare =
      bill.costs.heating.annualEurVariable / bill.costs.heating.annualEurTotal
    source = "bill"
  } else {
    variableShare = HEATING_ASSUMPTIONS.DEFAULT_VARIABLE_SHARE
    source = "assumption"
  }

  // Get variable EUR amount
  if (
    bill.costs.heating.annualEurVariable !== null &&
    bill.costs.heating.annualEurVariable !== undefined
  ) {
    variableEur = bill.costs.heating.annualEurVariable
  } else if (bill.costs.heating.annualEurTotal > 0) {
    variableEur = bill.costs.heating.annualEurTotal * variableShare
  } else {
    variableEur = 0
  }

  // Calculate savings percentage from temperature reduction
  const baseTemp = HEATING_ASSUMPTIONS.BASE_TEMPERATURE
  const targetTemp = inputs.targetTemperature
  const tempReduction = baseTemp - targetTemp

  // Each degree reduction saves approximately 6% of variable costs
  const tempSavingsPercent =
    tempReduction > 0
      ? tempReduction * HEATING_ASSUMPTIONS.SAVINGS_PER_DEGREE_PERCENT
      : 0

  // Ventilation savings (if proper ventilation is enabled)
  const ventilationSavingsPercent = inputs.ventilationToggle
    ? HEATING_ASSUMPTIONS.VENTILATION_SAVINGS_PERCENT
    : 0

  // Total savings percentage (combined, but capped at reasonable max)
  const totalSavingsPercent = Math.min(
    tempSavingsPercent + ventilationSavingsPercent,
    0.5
  ) // Cap at 50% max savings

  // Apply savings ONLY to variable portion
  const annualSavingsEur = variableEur * totalSavingsPercent

  // Ensure non-negative
  const annualEur = Math.max(0, annualSavingsEur)
  const monthlyEur = annualEur / 12

  return {
    annualEur,
    monthlyEur,
    assumptions: {
      variableShare,
      variableEur,
      baseTemp,
      targetTemp,
      tempReduction,
      tempSavingsPercent,
      ventilationSavingsPercent,
      totalSavingsPercent,
      source,
      note: "Savings apply only to variable share. Fixed costs remain unchanged.",
    },
  }
}
