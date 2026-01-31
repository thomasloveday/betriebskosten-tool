/**
 * Types for Scenario A (Shower behaviour) calculator.
 * Matches the workbook "Scenario A - Shower" tab and "Bill Inputs".
 */

export type ShowerTempLabel = "Kühl" | "Normal" | "Warm"

export interface ScenarioAInputs {
  /** Baseline: has low-flow (spar) shower head */
  hasLowFlowShowerHeadBaseline: boolean
  /** Baseline: shower duration in minutes */
  showerMinutesBaseline: number
  /** Baseline: shower temperature label */
  showerTempBaselineLabel: ShowerTempLabel
  /** Baseline: showers per week (all household) */
  showersPerWeekBaseline: number
  /** Scenario: has low-flow shower head */
  hasLowFlowShowerHeadScenario: boolean
  /** Scenario: shower duration in minutes */
  showerMinutesScenario: number
  /** Scenario: shower temperature label */
  showerTempScenarioLabel: ShowerTempLabel
  /** Scenario: showers per week */
  showersPerWeekScenario: number
  /** Cold water inlet temperature (°C) */
  coldInletTempC: number
  /** Hot water storage temperature (°C) */
  hotStorageTempC: number
  /** Share of unit warm water assumed to be shower-related (0–1). Default 0.85. */
  showerWarmWaterShareOfTotal?: number
}

export interface ScenarioAOutputs {
  /** Baseline warm water consumption (m³) */
  warmWaterM3Baseline: number | null
  /** Scenario warm water consumption (m³) */
  warmWaterM3Scenario: number | null
  /** Warm water saving (m³) */
  warmWaterM3Saving: number | null
  /** Baseline cold water consumption (m³) */
  coldWaterM3Baseline: number | null
  /** Scenario cold water consumption (m³) */
  coldWaterM3Scenario: number | null
  /** Cold water saving (m³) */
  coldWaterM3Saving: number | null
  /** Baseline annual cost (EUR) for WW+KW used in scenario */
  annualCostBaselineEur: number | null
  /** Scenario annual cost (EUR) for WW+KW */
  annualCostScenarioEur: number | null
  /** Total annual saving (EUR) */
  annualSavingEur: number | null
  /** Warm water share of annual saving (EUR) */
  annualSavingWarmWaterEur: number | null
  /** Cold water share of annual saving (EUR) */
  annualSavingColdWaterEur: number | null
  /** Monthly saving (EUR) */
  monthlySavingEur: number | null
}
