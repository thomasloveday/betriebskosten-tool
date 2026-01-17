import { Bill } from "../schema"
import {
  CalculatorInputs,
  TotalSavings,
  ModuleSavings,
} from "./types"
import { calcWarmWaterSavings } from "./warmWater"
import { calcColdWaterSavings } from "./coldWater"
import { calcHeatingSavings } from "./heating"
import { getAllAssumptions } from "./assumptions"

/**
 * Calculate total savings from all behavior changes.
 * 
 * @param inputs All calculator inputs
 * @param bill Bill data
 * @returns Total savings with breakdown per module
 */
export function calcTotalSavings(
  inputs: CalculatorInputs,
  bill: Bill
): TotalSavings {
  // Calculate savings for each module
  const warmWater = calcWarmWaterSavings(inputs.warmWater, bill)
  const coldWater = calcColdWaterSavings(
    inputs.coldWater,
    bill,
    inputs.warmWater
  )
  const heating = calcHeatingSavings(inputs.heating, bill)

  // Sum up total savings
  const annualEur = warmWater.annualEur + coldWater.annualEur + heating.annualEur
  const monthlyEur = annualEur / 12

  return {
    annualEur: Math.max(0, annualEur),
    monthlyEur: Math.max(0, monthlyEur),
    breakdown: {
      warmWater,
      coldWater,
      heating,
    },
    assumptions: getAllAssumptions(),
  }
}
