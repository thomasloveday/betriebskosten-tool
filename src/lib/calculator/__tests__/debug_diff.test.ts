import { describe, it, expect } from "vitest"
import { demoBill } from "../../demoBill"
import { calculateScenarioA } from "../scenarioA"
import {
  excelDemoScenarioAInputs,
  excelDemoExpected,
} from "../../demo/excelDemoFixture"

describe("DEBUG: scenarioA vs Excel", () => {
  it("shows actual vs expected values", () => {
    const result = calculateScenarioA(demoBill, excelDemoScenarioAInputs)

    console.log("=== ACTUAL (TypeScript) ===")
    console.log("annualSavingWarmWaterEur:", result.annualSavingWarmWaterEur)
    console.log("annualSavingColdWaterEur:", result.annualSavingColdWaterEur)
    console.log("annualSavingEur:", result.annualSavingEur)
    console.log("annualCostBaselineEur:", result.annualCostBaselineEur)
    console.log("annualCostScenarioEur:", result.annualCostScenarioEur)
    console.log("warmWaterM3Baseline:", result.warmWaterM3Baseline)
    console.log("warmWaterM3Scenario:", result.warmWaterM3Scenario)
    console.log("warmWaterM3Saving:", result.warmWaterM3Saving)
    console.log("coldWaterM3Baseline:", result.coldWaterM3Baseline)
    console.log("coldWaterM3Scenario:", result.coldWaterM3Scenario)
    console.log("coldWaterM3Saving:", result.coldWaterM3Saving)

    console.log("\n=== EXPECTED (Excel) ===")
    console.log("warmWaterSavingsEur:", excelDemoExpected.warmWaterSavingsEur)
    console.log("coldWaterSavingsEur:", excelDemoExpected.coldWaterSavingsEur)
    console.log("totalSavingsEur:", excelDemoExpected.totalSavingsEur)
    console.log("warmWaterBaselineEur:", excelDemoExpected.warmWaterBaselineEur)
    console.log("warmWaterScenarioEur:", excelDemoExpected.warmWaterScenarioEur)
    console.log("coldWaterBaselineEur:", excelDemoExpected.coldWaterBaselineEur)
    console.log("coldWaterScenarioEur:", excelDemoExpected.coldWaterScenarioEur)

    console.log("\n=== DIFFS ===")
    if (excelDemoExpected.warmWaterSavingsEur != null)
      console.log("warmWaterSavings diff:", (result.annualSavingWarmWaterEur! - excelDemoExpected.warmWaterSavingsEur).toFixed(6))
    if (excelDemoExpected.coldWaterSavingsEur != null)
      console.log("coldWaterSavings diff:", (result.annualSavingColdWaterEur! - excelDemoExpected.coldWaterSavingsEur).toFixed(6))
    if (excelDemoExpected.totalSavingsEur != null)
      console.log("totalSavings diff:", (result.annualSavingEur! - excelDemoExpected.totalSavingsEur).toFixed(6))

    // Bill input values used
    console.log("\n=== BILL INPUT VALUES ===")
    console.log("warmWater.consumptionM3:", demoBill.attachments?.energyBreakdown?.warmWater?.consumptionM3)
    console.log("warmWater.totalEur:", demoBill.attachments?.energyBreakdown?.warmWater?.totalEur)
    console.log("warmWater.baseEur:", demoBill.attachments?.energyBreakdown?.warmWater?.baseEur)
    console.log("warmWater.variableEur:", demoBill.attachments?.energyBreakdown?.warmWater?.variableEur)
    console.log("coldWater.consumptionM3:", demoBill.attachments?.energyBreakdown?.coldWater?.consumptionM3)
    console.log("coldWater.costEur:", demoBill.attachments?.energyBreakdown?.coldWater?.costEur)
    console.log("buildingInputs:", JSON.stringify(demoBill.attachments?.buildingInputs, null, 2))

    expect(result.annualSavingEur).not.toBeNull()
  })
})
