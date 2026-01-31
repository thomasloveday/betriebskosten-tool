/**
 * Utility functions for calculating contextual comparisons for consumption values.
 * Translates abstract numbers (m³, heating units) into relatable real-world comparisons.
 */

export interface ConsumptionComparison {
  label: string
  value: number
  unit: string
  description: string
}

// Conversion constants
const OLYMPIC_POOL_M3 = 2500 // Standard Olympic pool volume
const BATHTUB_M3 = 0.15 // Average bathtub volume
const SHOWER_10MIN_M3 = 0.05 // Average 10-minute shower
const GERMAN_AVG_WATER_M3_PER_YEAR = 44 // Average German water consumption per person per year
const LITERS_PER_M3 = 1000

// Average heating consumption: ~150 kWh/m²/year for typical apartment
// Heating units are often roughly equivalent to kWh, but can vary by system
const AVG_HEATING_KWH_PER_M2 = 150

/**
 * Calculate contextual comparisons for cold water consumption (m³)
 */
export function getColdWaterComparisons(m3: number): ConsumptionComparison[] {
  if (m3 <= 0 || !isFinite(m3)) {
    return []
  }

  const comparisons: ConsumptionComparison[] = []

  // Olympic pools comparison
  const pools = m3 / OLYMPIC_POOL_M3
  if (pools >= 0.001) {
    comparisons.push({
      label: "Olympische Schwimmbecken",
      value: pools,
      unit: pools < 0.01 ? "Teile" : pools < 1 ? "Teile" : "Stück",
      description: pools < 0.01
        ? `Das entspricht etwa ${(pools * 1000).toFixed(1)} Promille eines olympischen Schwimmbeckens.`
        : pools < 1
        ? `Das entspricht etwa ${(pools * 100).toFixed(1)}% eines olympischen Schwimmbeckens.`
        : `Das entspricht etwa ${pools.toFixed(2)} olympischen Schwimmbecken.`,
    })
  }

  // Bathtubs comparison
  const bathtubs = m3 / BATHTUB_M3
  if (bathtubs >= 0.1) {
    comparisons.push({
      label: "Badewannen",
      value: bathtubs,
      unit: bathtubs < 1 ? "Teile" : "Stück",
      description:
        bathtubs < 1
          ? `Das entspricht etwa ${(bathtubs * 100).toFixed(0)}% einer Badewanne.`
          : bathtubs < 10
          ? `Das entspricht etwa ${bathtubs.toFixed(1)} Badewannen – oder ${Math.round(bathtubs * 3)} Duschen à 10 Minuten.`
          : `Das entspricht etwa ${Math.round(bathtubs)} Badewannen.`,
    })
  }

  // Daily average comparison
  const dailyLiters = (m3 * LITERS_PER_M3) / 365
  const avgDailyLiters = (GERMAN_AVG_WATER_M3_PER_YEAR * LITERS_PER_M3) / 365
  comparisons.push({
    label: "Täglicher Durchschnitt",
    value: dailyLiters,
    unit: "Liter",
    description:
      dailyLiters > avgDailyLiters
        ? `Das sind etwa ${Math.round(dailyLiters)} Liter pro Tag – deutlich mehr als der deutsche Durchschnitt von ~${Math.round(avgDailyLiters)} Litern.`
        : dailyLiters < avgDailyLiters * 0.8
        ? `Das sind etwa ${Math.round(dailyLiters)} Liter pro Tag – weniger als der deutsche Durchschnitt von ~${Math.round(avgDailyLiters)} Litern.`
        : `Das sind etwa ${Math.round(dailyLiters)} Liter pro Tag – ähnlich dem deutschen Durchschnitt von ~${Math.round(avgDailyLiters)} Litern.`,
  })

  // Comparison to German average
  const vsAverage = m3 / GERMAN_AVG_WATER_M3_PER_YEAR
  if (Math.abs(vsAverage - 1) > 0.1) {
    comparisons.push({
      label: "Vergleich zum Durchschnitt",
      value: vsAverage,
      unit: "×",
      description:
        vsAverage > 1
          ? `Zum Vergleich: Der durchschnittliche Deutsche verbraucht ~${GERMAN_AVG_WATER_M3_PER_YEAR} m³/Jahr. Sie liegen bei etwa ${vsAverage.toFixed(1)}× diesem Wert.`
          : `Zum Vergleich: Der durchschnittliche Deutsche verbraucht ~${GERMAN_AVG_WATER_M3_PER_YEAR} m³/Jahr. Sie liegen bei etwa ${(vsAverage * 100).toFixed(0)}% dieses Werts.`,
    })
  }

  return comparisons
}

/**
 * Calculate contextual comparisons for warm water consumption (m³)
 */
export function getWarmWaterComparisons(m3: number): ConsumptionComparison[] {
  if (m3 <= 0 || !isFinite(m3)) {
    return []
  }

  const comparisons: ConsumptionComparison[] = []

  // Showers comparison
  const showers = m3 / SHOWER_10MIN_M3
  if (showers >= 1) {
    comparisons.push({
      label: "Duschen",
      value: showers,
      unit: "Stück",
      description:
        showers < 10
          ? `Das entspricht etwa ${Math.round(showers)} Duschen à 10 Minuten.`
          : showers < 100
          ? `Das entspricht etwa ${Math.round(showers)} Duschen à 10 Minuten – oder ${Math.round(showers / 7)} Duschen pro Woche über ein Jahr.`
          : `Das entspricht etwa ${Math.round(showers)} Duschen à 10 Minuten – das wären ${Math.round(showers / 365)} Duschen pro Tag.`,
    })
  }

  // Bathtubs comparison
  const bathtubs = m3 / BATHTUB_M3
  if (bathtubs >= 0.5) {
    comparisons.push({
      label: "Badewannen",
      value: bathtubs,
      unit: bathtubs < 1 ? "Teile" : "Stück",
      description:
        bathtubs < 1
          ? `Das entspricht etwa ${(bathtubs * 100).toFixed(0)}% einer Badewanne.`
          : `Das entspricht etwa ${bathtubs.toFixed(1)} Badewannen.`,
    })
  }

  // Daily average for warm water (typically 30-50% of total water)
  const dailyLiters = (m3 * LITERS_PER_M3) / 365
  comparisons.push({
    label: "Täglicher Warmwasserverbrauch",
    value: dailyLiters,
    unit: "Liter",
    description: `Das sind etwa ${Math.round(dailyLiters)} Liter Warmwasser pro Tag – für Kochen, Spülen, Waschen und Körperpflege.`,
  })

  return comparisons
}

/**
 * Calculate contextual comparisons for heating consumption (units)
 * Note: Heating units vary by system, but are often roughly equivalent to kWh
 */
export function getHeatingComparisons(
  units: number,
  livingAreaM2?: number | null
): ConsumptionComparison[] {
  if (units <= 0 || !isFinite(units)) {
    return []
  }

  const comparisons: ConsumptionComparison[] = []

  // Estimate kWh (assuming units ≈ kWh for most systems)
  const estimatedKwh = units

  // If we have living area, calculate per m²
  if (livingAreaM2 && livingAreaM2 > 0) {
    const kwhPerM2 = estimatedKwh / livingAreaM2
    const avgKwhPerM2 = AVG_HEATING_KWH_PER_M2

    comparisons.push({
      label: "Verbrauch pro Quadratmeter",
      value: kwhPerM2,
      unit: "kWh/m²",
      description:
        kwhPerM2 > avgKwhPerM2 * 1.2
          ? `Das sind etwa ${Math.round(kwhPerM2)} kWh/m² – deutlich über dem Durchschnitt von ~${avgKwhPerM2} kWh/m² für typische Wohnungen.`
          : kwhPerM2 < avgKwhPerM2 * 0.8
          ? `Das sind etwa ${Math.round(kwhPerM2)} kWh/m² – unter dem Durchschnitt von ~${avgKwhPerM2} kWh/m² für typische Wohnungen.`
          : `Das sind etwa ${Math.round(kwhPerM2)} kWh/m² – ähnlich dem Durchschnitt von ~${avgKwhPerM2} kWh/m² für typische Wohnungen.`,
    })
  }

  // Total energy comparison
  comparisons.push({
    label: "Gesamtenergie",
    value: estimatedKwh,
    unit: "kWh",
    description: `Das entspricht etwa ${Math.round(estimatedKwh)} kWh Heizenergie pro Jahr – genug, um eine ${Math.round(estimatedKwh / 2000)}-Watt-Heizung ein Jahr lang zu betreiben.`,
  })

  // Monthly average
  const monthlyKwh = estimatedKwh / 12
  comparisons.push({
    label: "Monatlicher Durchschnitt",
    value: monthlyKwh,
    unit: "kWh",
    description: `Im Durchschnitt etwa ${Math.round(monthlyKwh)} kWh pro Monat – wobei der Verbrauch in den Wintermonaten deutlich höher liegt.`,
  })

  return comparisons
}
