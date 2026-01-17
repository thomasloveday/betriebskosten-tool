import { Bill } from "../schema"
import { ColdWaterInputs, WarmWaterInputs, ModuleSavings } from "./types"
import { COLD_WATER_ASSUMPTIONS } from "./assumptions"
import { calcWarmWaterSavings } from "./warmWater"

/**
 * Calculate cold water savings.
 * 
 * For MVP: Cold water savings are derived from warm water shower volume.
 * Shower uses both warm and cold water, so reducing shower volume saves both.
 * 
 * @param inputs Cold water inputs (currently unused, kept for future expansion)
 * @param bill Bill data
 * @param warmWaterInputs Warm water inputs to derive cold water savings
 * @returns Savings in EUR and assumptions used
 */
export function calcColdWaterSavings(
  inputs: ColdWaterInputs,
  bill: Bill,
  warmWaterInputs: WarmWaterInputs
): ModuleSavings {
  // Calculate warm water volume first
  const warmWaterResult = calcWarmWaterSavings(warmWaterInputs, bill)

  // Derive cold water volume from warm water (shower uses both)
  // Assumption: 30% of shower volume is cold water
  const coldWaterVolumeLiters =
    warmWaterResult.assumptions.volumeLitersPerYear *
    COLD_WATER_ASSUMPTIONS.COLD_WATER_SHARE_OF_SHOWER

  // Convert to m³
  const coldWaterVolumeM3 = coldWaterVolumeLiters / 1000

  // Get cost per m³ from bill or use assumption
  let costPerM3: number
  let source: string

  if (
    bill.costs.coldWater?.annualEurTotal &&
    bill.costs.coldWater?.volumeM3 &&
    bill.costs.coldWater.volumeM3 > 0
  ) {
    costPerM3 = bill.costs.coldWater.annualEurTotal / bill.costs.coldWater.volumeM3
    source = "bill"
  } else {
    costPerM3 = COLD_WATER_ASSUMPTIONS.COST_PER_M3_EUR
    source = "assumption"
  }

  // Calculate savings
  const annualSavingsEur = coldWaterVolumeM3 * costPerM3

  // Ensure non-negative
  const annualEur = Math.max(0, annualSavingsEur)
  const monthlyEur = annualEur / 12

  return {
    annualEur,
    monthlyEur,
    assumptions: {
      coldWaterVolumeLiters,
      coldWaterVolumeM3,
      costPerM3,
      coldWaterShareOfShower: COLD_WATER_ASSUMPTIONS.COLD_WATER_SHARE_OF_SHOWER,
      source,
      derivedFrom: "warmWaterShower",
    },
  }
}
