import { Bill } from "./schema"
import { normaliseGeminiExtraction } from "./demo/normaliseGemini"
import { parseEnergyBreakdown } from "./demo/parseEnergyBreakdown"
import geminiExtraction from "./demo/gemini_extraction.json"

/**
 * Full example bill data from Gemini extraction.
 * Includes detailed cost statement (Anlage 1) with all line items.
 * Values are normalised from gemini_extraction.json.
 */
function buildDemoBill(): Bill {
  // Normalise Gemini extraction JSON
  const bill = normaliseGeminiExtraction(geminiExtraction as any)

  // Parse energy breakdown from extra details
  const energyBreakdown = parseEnergyBreakdown()

  // Update costs based on energy breakdown
  if (energyBreakdown.warmWater) {
    bill.costs.warmWater = {
      annualEurTotal: energyBreakdown.warmWater.totalEur,
    }
  }

  if (energyBreakdown.coldWater) {
    const coldWaterTotal = energyBreakdown.coldWater.costEur + energyBreakdown.coldWater.rainWaterEur
    bill.costs.coldWater = {
      annualEurTotal: coldWaterTotal,
      volumeM3: energyBreakdown.coldWater.consumptionM3,
    }
  }

  // Update heating costs with variable/fixed split from energy breakdown
  // Note: HEIZKOSTEN category (641.84) includes: warm water (267.25) + heating (105.46) + ventilationHeat (269.13)
  // For the calculator, bill.costs.heating should represent just the heating component:
  // - heating (105.46): base 73.87 + variable 31.59
  // - ventilationHeat (269.13): fixed component
  // - Total heating = 105.46 + 269.13 = 374.59
  if (energyBreakdown.heating) {
    // Heating variable: 31.59 (from heating consumption component)
    // Heating fixed: 73.87 (heating base) + 269.13 (ventilationHeat) = 342.00
    // Heating total: 105.46 (heating) + 269.13 (ventilationHeat) = 374.59
    const heatingVariable = energyBreakdown.heating.variableEur // 31.59
    const heatingFixed = energyBreakdown.heating.baseEur + (energyBreakdown.ventilationHeat?.totalEur ?? 0) // 73.87 + 269.13 = 342.00
    const heatingTotal = energyBreakdown.heating.totalEur + (energyBreakdown.ventilationHeat?.totalEur ?? 0) // 105.46 + 269.13 = 374.59

    bill.costs.heating = {
      annualEurTotal: heatingTotal, // Use actual heating total (374.59), not category total (641.84)
      annualEurVariable: heatingVariable,
      annualEurFixed: heatingFixed,
      variableShare: heatingTotal > 0 ? heatingVariable / heatingTotal : undefined,
    }
  }

  // Add energy breakdown and cost allocation to attachments
  bill.attachments = {
    ...bill.attachments,
    energyBreakdown,
    costAllocation: {
      heating: {
        baseSharePct: 50,
        variableSharePct: 50,
        baseAllocation: "AREA_M2",
        variableAllocation: "METER_UNITS",
      },
      warmWater: {
        baseSharePct: 50,
        variableSharePct: 50,
        baseAllocation: "AREA_M2",
        variableAllocation: "M3",
      },
      ventilationHeat: {
        baseSharePct: 100,
        variableSharePct: 0,
        baseAllocation: "AREA_M2",
        variableAllocation: null,
      },
    },
  }

  return bill
}

export const demoBill: Bill = buildDemoBill()
