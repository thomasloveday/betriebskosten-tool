import { EnergyBreakdown } from "@/lib/schema"

/**
 * Parse energy breakdown from the extra details markdown.
 * Values are hardcoded from gemini_extra_details.md:
 *
 * - coldWater total 316.17 split: 311.72 + 4.45, consumption 59.534 m³, unit price 5.23597658 €/m³, rainwater rate 0.17 €/m²
 * - warmWater total 267.25: base 94.69, variable 172.56, consumption 14.553 m³, unit price 11.85738501 €/m³
 * - heating total 105.46: base 73.87, variable 31.59, consumption 421 units, unit price ~0.075 €/unit
 * - ventilationHeat total 269.13, rate 10.29 €/m²
 */
export function parseEnergyBreakdown(): EnergyBreakdown {
  return {
    coldWater: {
      costEur: 311.72,
      consumptionM3: 59.534,
      unitPriceEurPerM3: 5.23597658,
      rainWaterEur: 4.45,
      rainWaterRateEurPerM2: 0.17,
    },
    warmWater: {
      totalEur: 267.25,
      baseEur: 94.69,
      variableEur: 172.56,
      consumptionM3: 14.553,
      unitPriceEurPerM3: 11.85738501,
    },
    heating: {
      totalEur: 105.46,
      baseEur: 73.87,
      variableEur: 31.59,
      consumptionUnits: 421,
      unitPriceEurPerUnit: 0.075, // Approximate: 31.59 / 421 ≈ 0.075
    },
    ventilationHeat: {
      totalEur: 269.13,
      rateEurPerM2: 10.29,
    },
  }
}
