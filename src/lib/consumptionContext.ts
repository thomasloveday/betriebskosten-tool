/**
 * Utility functions for contextual comparisons for consumption values.
 * Translates m³ into relatable real-world comparisons (volume: hand basins, bathtubs; daily use).
 */

export interface ConsumptionComparison {
  label: string
  value: number
  unit: string
  description: string
  /** Lucide icon name for display, e.g. "Bath", "Droplets", "GlassWater" */
  icon?: string
  /** Source ID from sources-and-assumptions for citation link */
  sourceId?: string
}

/**
 * Format comparison value with unit for display (Einheiten).
 */
export function formatValueWithUnit(comp: ConsumptionComparison): string {
  const v = comp.value
  const u = comp.unit
  if (u === "Liter") {
    return `${Math.round(v)} ${u}`
  }
  if (u === "Stück" || u === "Teile") {
    const n =
      v >= 1
        ? Number.isInteger(v)
          ? String(Math.round(v))
          : v.toFixed(1).replace(".", ",")
        : v < 0.1
          ? (v * 100).toFixed(0)
          : v.toFixed(1).replace(".", ",")
    const label = comp.label.includes("Badewanne")
      ? "Badewannen"
      : comp.label.includes("Handwaschbecken")
        ? "Handwaschbecken"
        : u
    return `${n} ${label}`
  }
  return `${v.toFixed(1).replace(".", ",")} ${u}`
}

// Conversion constants
const BATHTUB_M3 = 0.15 // Average bathtub volume (150 L)
const HAND_SINK_LITERS = 5 // Typical hand basin full volume
const LITERS_PER_M3 = 1000
// German average cold water per person: 121 L/day total (BDEW 2023) minus 33 L warm water = ~88 L/day
const GERMAN_AVG_COLD_WATER_LITERS_PER_DAY = 88
// German average warm water: ~33 L/day per person (warmwasserspiegel.de / BDEW 2023)
const GERMAN_AVG_WARM_WATER_LITERS_PER_DAY = 33
// German average Heiz- und Warmwasserkosten: ~17 EUR/m²/year (Heizspiegel 2025, Fernwärme MFH)
const GERMAN_AVG_HEATING_WW_EUR_PER_M2 = 17
// Plausible range for heating+WW cost per m² (EUR/year); outside this we skip the comparison
const HEATING_EUR_PER_M2_MIN = 2
const HEATING_EUR_PER_M2_MAX = 50

/**
 * Contextual comparisons for cold water consumption (m³).
 * Focus: volume as hand basins, daily use vs average.
 */
export function getColdWaterComparisons(m3: number): ConsumptionComparison[] {
  if (m3 <= 0 || !isFinite(m3)) {
    return []
  }

  const comparisons: ConsumptionComparison[] = []
  const liters = m3 * LITERS_PER_M3

  // Handwaschbecken (full hand basins)
  const sinks = liters / HAND_SINK_LITERS
  if (sinks >= 0.5) {
    comparisons.push({
      label: "Handwaschbecken",
      value: sinks,
      unit: "Stück",
      description: "Voll gefüllte Handwaschbecken.",
      icon: "GlassWater",
    })
  }

  // Daily average vs German average
  const dailyLiters = liters / 365
  const avgDaily = GERMAN_AVG_COLD_WATER_LITERS_PER_DAY
  comparisons.push({
    label: "Täglicher Verbrauch",
    value: dailyLiters,
    unit: "Liter",
    description:
      dailyLiters > avgDaily * 1.2
        ? `Pro Tag – deutlich mehr als der deutsche Durchschnitt von ~${avgDaily} Litern.`
        : dailyLiters < avgDaily * 0.8
        ? `Pro Tag – weniger als der deutsche Durchschnitt von ~${avgDaily} Litern.`
        : `Pro Tag – ähnlich dem deutschen Durchschnitt von ~${avgDaily} Litern.`,
    icon: "Droplets",
    sourceId: "bdew-water-total-avg",
  })

  return comparisons
}

/**
 * Contextual comparisons for warm water consumption (m³).
 * Focus: volume as bathtubs, daily use.
 */
export function getWarmWaterComparisons(m3: number): ConsumptionComparison[] {
  if (m3 <= 0 || !isFinite(m3)) {
    return []
  }

  const comparisons: ConsumptionComparison[] = []

  // Badewannen
  const bathtubs = m3 / BATHTUB_M3
  if (bathtubs >= 0.1) {
    comparisons.push({
      label: "Badewannen",
      value: bathtubs,
      unit: bathtubs < 1 ? "Teile" : "Stück",
      description: "Voll gefüllte Badewannen.",
      icon: "Bath",
    })
  }

  // Daily average vs German average
  const dailyLiters = (m3 * LITERS_PER_M3) / 365
  const avgDaily = GERMAN_AVG_WARM_WATER_LITERS_PER_DAY
  comparisons.push({
    label: "Täglicher Verbrauch",
    value: dailyLiters,
    unit: "Liter",
    description:
      dailyLiters > avgDaily * 1.2
        ? `Pro Tag – deutlich mehr als der deutsche Durchschnitt von ~${avgDaily} Litern.`
        : dailyLiters < avgDaily * 0.8
        ? `Pro Tag – weniger als der deutsche Durchschnitt von ~${avgDaily} Litern.`
        : `Pro Tag – ähnlich dem deutschen Durchschnitt von ~${avgDaily} Litern.`,
    icon: "Droplets",
    sourceId: "warmwasserspiegel-avg",
  })

  return comparisons
}

/**
 * Contextual comparisons for heating cost (EUR/year, living area m²).
 * Compares combined Heiz- und Warmwasserkosten per m² to the German average from the
 * Heizspiegel (~17 EUR/m²/year for Fernwärme in MFH). The Heizspiegel always includes
 * warm water preparation, so we must add both costs for a fair comparison.
 * Only returns a comparison if the computed EUR/m² is within a plausible range (2–50 EUR/m²/year).
 */
export function getHeatingComparisons(
  heatingCostEur: number,
  warmWaterCostEur: number,
  livingAreaM2: number | null | undefined
): ConsumptionComparison[] {
  const totalCostEur = (heatingCostEur || 0) + (warmWaterCostEur || 0)
  if (
    totalCostEur <= 0 ||
    !isFinite(totalCostEur) ||
    livingAreaM2 == null ||
    livingAreaM2 <= 0 ||
    !isFinite(livingAreaM2)
  ) {
    return []
  }

  const eurPerM2 = totalCostEur / livingAreaM2
  if (eurPerM2 < HEATING_EUR_PER_M2_MIN || eurPerM2 > HEATING_EUR_PER_M2_MAX) {
    return []
  }

  const avgEurPerM2 = GERMAN_AVG_HEATING_WW_EUR_PER_M2
  return [
    {
      label: "Heiz- und Warmwasserkosten pro m²",
      value: eurPerM2,
      unit: "EUR/m²",
      description:
        eurPerM2 > avgEurPerM2 * 1.2
          ? `Pro Jahr (inkl. Warmwasser) – deutlich mehr als der Durchschnitt von ~${avgEurPerM2} EUR/m².`
          : eurPerM2 < avgEurPerM2 * 0.8
          ? `Pro Jahr (inkl. Warmwasser) – weniger als der Durchschnitt von ~${avgEurPerM2} EUR/m².`
          : `Pro Jahr (inkl. Warmwasser) – ähnlich dem Durchschnitt von ~${avgEurPerM2} EUR/m².`,
      icon: "Thermometer",
      sourceId: "heizspiegel-2025",
    },
  ]
}
