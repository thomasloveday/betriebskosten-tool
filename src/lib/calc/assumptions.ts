/**
 * Centralized assumptions and constants for calculations.
 * These values are returned in calculation results so the UI can display them.
 */

// Warm water assumptions
export const WARM_WATER_ASSUMPTIONS = {
  // Flow rates in liters per minute
  FLOW_STANDARD: 12, // Standard shower head
  FLOW_SPAR: 6, // Water-saving shower head

  // Temperature presets (target temperature in °C) – match Excel model (Kühl/Normal/Warm)
  TEMP_WARM: 40,
  TEMP_MITTEL: 36,
  TEMP_KUEHL: 32,

  // Cold water inlet temperature (°C) – NHSH region typical
  COLD_WATER_TEMP: 11.4,

  // Energy cost per kWh (fallback if not in bill)
  ENERGY_COST_PER_KWH_EUR: 0.30,

  // Specific heat capacity of water (kJ/kg·K)
  WATER_SPECIFIC_HEAT: 4.186, // kJ/kg·K

  // Water density (kg/L)
  WATER_DENSITY: 1, // kg/L

  // Conversion: 1 kWh = 3600 kJ
  KWH_TO_KJ: 3600,
} as const

// Cold water assumptions
export const COLD_WATER_ASSUMPTIONS = {
  // Cold water cost per m³ (fallback if not in bill)
  COST_PER_M3_EUR: 2.0,

  // Cold water savings are derived from warm water shower savings
  // (shower uses both warm and cold water)
  COLD_WATER_SHARE_OF_SHOWER: 0.3, // 30% of shower volume is cold water
} as const

// Heating assumptions
export const HEATING_ASSUMPTIONS = {
  // Temperature reduction savings (rough estimate)
  // Each degree reduction saves approximately 6% of variable heating costs
  SAVINGS_PER_DEGREE_PERCENT: 0.06,

  // Base temperature assumption (if not specified)
  BASE_TEMPERATURE: 20, // °C

  // Ventilation impact
  // Proper ventilation (stoßlüften) reduces heating needs by ~10%
  VENTILATION_SAVINGS_PERCENT: 0.1,

  // Minimum variable share if not specified in bill
  DEFAULT_VARIABLE_SHARE: 0.6, // 60%
} as const

/**
 * Get all assumptions as a flat object for UI display
 */
export function getAllAssumptions() {
  return {
    warmWater: WARM_WATER_ASSUMPTIONS,
    coldWater: COLD_WATER_ASSUMPTIONS,
    heating: HEATING_ASSUMPTIONS,
  }
}
