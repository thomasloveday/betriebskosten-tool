import { Bill } from "../schema"

/**
 * Calculator input types
 */

export type FlowPreset = "standard" | "spar"
export type TemperaturePreset = "warm" | "mittel" | "kuehl"
export type HeatingTemperaturePreset = 17 | 20 | 22

export interface WarmWaterInputs {
  showerMinutes: number
  showersPerWeek: number
  flowPreset: FlowPreset
  temperaturePreset: TemperaturePreset
}

export interface ColdWaterInputs {
  // Cold water savings are derived from warm water shower volume
  // (shower uses both warm and cold water)
  // This is kept simple for MVP - can add explicit cold water inputs later
}

export interface HeatingInputs {
  targetTemperature: HeatingTemperaturePreset
  ventilationToggle: boolean // true = stoßlüften (proper ventilation)
}

export interface CalculatorInputs {
  warmWater: WarmWaterInputs
  coldWater: ColdWaterInputs
  heating: HeatingInputs
}

/**
 * Calculation result for a single module
 */
export interface ModuleSavings {
  annualEur: number
  monthlyEur: number
  assumptions: Record<string, any>
}

/**
 * Total savings result
 */
export interface TotalSavings {
  annualEur: number
  monthlyEur: number
  breakdown: {
    warmWater: ModuleSavings
    coldWater: ModuleSavings
    heating: ModuleSavings
  }
  assumptions: Record<string, any>
}
