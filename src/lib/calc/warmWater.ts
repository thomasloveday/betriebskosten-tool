import { Bill } from "../schema"
import { WarmWaterInputs, ModuleSavings } from "./types"
import { WARM_WATER_ASSUMPTIONS } from "./assumptions"

/**
 * Calculate warm water savings from shower behavior changes.
 * 
 * Formula:
 * 1. Calculate annual shower volume (L/year)
 * 2. Calculate energy needed to heat water (kWh/year)
 * 3. Convert to EUR using bill data or assumptions
 * 
 * @param inputs User behavior inputs
 * @param bill Bill data (may have missing fields)
 * @returns Savings in EUR and assumptions used
 */
export function calcWarmWaterSavings(
  inputs: WarmWaterInputs,
  bill: Bill
): ModuleSavings {
  // Get flow rate based on preset
  const flowRateLpm =
    inputs.flowPreset === "spar"
      ? WARM_WATER_ASSUMPTIONS.FLOW_SPAR
      : WARM_WATER_ASSUMPTIONS.FLOW_STANDARD

  // Get target temperature
  const targetTemp =
    inputs.temperaturePreset === "warm"
      ? WARM_WATER_ASSUMPTIONS.TEMP_WARM
      : inputs.temperaturePreset === "mittel"
      ? WARM_WATER_ASSUMPTIONS.TEMP_MITTEL
      : WARM_WATER_ASSUMPTIONS.TEMP_KUEHL

  // Calculate annual shower volume (L/year)
  const minutesPerYear = inputs.showerMinutes * inputs.showersPerWeek * 52
  const volumeLitersPerYear = flowRateLpm * minutesPerYear

  // Calculate energy needed to heat water
  // Energy (kWh) = Volume (L) × Density (kg/L) × Specific Heat (kJ/kg·K) × ΔT (K) / 3600 (kJ/kWh)
  const deltaT = targetTemp - WARM_WATER_ASSUMPTIONS.COLD_WATER_TEMP
  const energyKwh =
    (volumeLitersPerYear *
      WARM_WATER_ASSUMPTIONS.WATER_DENSITY *
      WARM_WATER_ASSUMPTIONS.WATER_SPECIFIC_HEAT *
      deltaT) /
    WARM_WATER_ASSUMPTIONS.KWH_TO_KJ

  // Get cost per kWh - use assumption (bill doesn't provide energy consumption)
  // In a full implementation, we could estimate from bill total if we had baseline consumption
  const costPerKwh = WARM_WATER_ASSUMPTIONS.ENERGY_COST_PER_KWH_EUR

  // Calculate baseline cost (assumed default behavior)
  const baselineMinutes = 15 // minutes per shower
  const baselineShowersPerWeek = 7
  const baselineFlowLpm = WARM_WATER_ASSUMPTIONS.FLOW_STANDARD
  const baselineTemp = WARM_WATER_ASSUMPTIONS.TEMP_WARM

  const baselineMinutesPerYear = baselineMinutes * baselineShowersPerWeek * 52
  const baselineVolumeLitersPerYear = baselineFlowLpm * baselineMinutesPerYear
  const baselineDeltaT = baselineTemp - WARM_WATER_ASSUMPTIONS.COLD_WATER_TEMP
  const baselineEnergyKwh =
    (baselineVolumeLitersPerYear *
      WARM_WATER_ASSUMPTIONS.WATER_DENSITY *
      WARM_WATER_ASSUMPTIONS.WATER_SPECIFIC_HEAT *
      baselineDeltaT) /
    WARM_WATER_ASSUMPTIONS.KWH_TO_KJ

  const baselineCostEur = baselineEnergyKwh * costPerKwh

  // Calculate new behavior cost
  const newCostEur = energyKwh * costPerKwh

  // Savings = baseline - new
  const annualSavingsEur = baselineCostEur - newCostEur

  // Ensure non-negative
  const annualEur = Math.max(0, annualSavingsEur)
  const monthlyEur = annualEur / 12

  return {
    annualEur,
    monthlyEur,
    assumptions: {
      flowRateLpm,
      targetTemp,
      coldWaterTemp: WARM_WATER_ASSUMPTIONS.COLD_WATER_TEMP,
      volumeLitersPerYear,
      energyKwh,
      costPerKwh,
      baselineMinutes,
      baselineShowersPerWeek,
      baselineFlowLpm,
      baselineTemp,
      baselineEnergyKwh,
      baselineCostEur,
      newCostEur,
      source: bill.costs.warmWater?.annualEurTotal
        ? "bill"
        : "assumption",
    },
  }
}
