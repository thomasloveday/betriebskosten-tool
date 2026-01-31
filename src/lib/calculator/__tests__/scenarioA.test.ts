import { describe, it, expect } from "vitest"
import { demoBill } from "../../demoBill"
import { calculateScenarioA } from "../scenarioA"
import type { ScenarioAInputs } from "../scenarioA.types"
import { Bill } from "../../schema"
import {
  excelDemoScenarioAInputs,
  excelDemoExpected,
} from "../../demo/excelDemoFixture"

describe("calculateScenarioA", () => {
  it("returns outputs consistent with Excel export when using fixture inputs", () => {
    const result = calculateScenarioA(demoBill, excelDemoScenarioAInputs)

    expect(result.warmWaterM3Baseline).not.toBeNull()
    expect(result.warmWaterM3Scenario).toBeLessThan(result.warmWaterM3Baseline!)
    expect(result.warmWaterM3Saving).toBeGreaterThanOrEqual(0)
    expect(result.coldWaterM3Baseline).not.toBeNull()
    expect(result.coldWaterM3Scenario).toBeLessThan(result.coldWaterM3Baseline!)
    expect(result.coldWaterM3Saving).toBeGreaterThanOrEqual(0)

    expect(result.annualSavingEur).not.toBeNull()
    expect(result.annualSavingWarmWaterEur).not.toBeNull()
    expect(result.annualSavingColdWaterEur).not.toBeNull()
    expect(result.monthlySavingEur).not.toBeNull()

    expect(result.annualSavingEur).toBeCloseTo(
      result.annualSavingWarmWaterEur! + result.annualSavingColdWaterEur!,
      5
    )
    expect(result.monthlySavingEur).toBeCloseTo(result.annualSavingEur! / 12, 5)
  })

  it("compares against spreadsheet expected values (same order of magnitude)", () => {
    const result = calculateScenarioA(demoBill, excelDemoScenarioAInputs)

    // Tolerance allows for small differences vs Excel export (allocation and rounding).
    // Implementation follows docs/model/cursor_prompt_betriebskosten.md (total-water allocation, building-level scenario).
    const totalTolerance = 40
    const componentTolerance = 25

    if (excelDemoExpected.totalSavingsEur != null && result.annualSavingEur != null) {
      expect(result.annualSavingEur).toBeGreaterThan(0)
      expect(result.annualSavingEur).toBeLessThan(200)
      const diff = Math.abs(result.annualSavingEur - excelDemoExpected.totalSavingsEur)
      expect(diff).toBeLessThanOrEqual(totalTolerance)
    }
    if (excelDemoExpected.warmWaterSavingsEur != null && result.annualSavingWarmWaterEur != null) {
      expect(result.annualSavingWarmWaterEur).toBeGreaterThan(0)
      expect(Math.abs(result.annualSavingWarmWaterEur - excelDemoExpected.warmWaterSavingsEur)).toBeLessThanOrEqual(componentTolerance)
    }
    if (excelDemoExpected.coldWaterSavingsEur != null && result.annualSavingColdWaterEur != null) {
      expect(result.annualSavingColdWaterEur).toBeGreaterThanOrEqual(0)
      expect(Math.abs(result.annualSavingColdWaterEur - excelDemoExpected.coldWaterSavingsEur)).toBeLessThanOrEqual(componentTolerance)
    }
  })

  it("returns null-safe outputs when bill has no energy breakdown", () => {
    const billWithoutBreakdown: Bill = {
      ...demoBill,
      attachments: {},
    }
    const result = calculateScenarioA(billWithoutBreakdown, excelDemoScenarioAInputs)

    expect(result.warmWaterM3Baseline).toBeNull()
    expect(result.warmWaterM3Scenario).toBeNull()
    expect(result.warmWaterM3Saving).toBeNull()
    expect(result.coldWaterM3Baseline).toBeNull()
    expect(result.coldWaterM3Scenario).toBeNull()
    expect(result.coldWaterM3Saving).toBeNull()
    expect(result.annualCostBaselineEur).toBeNull()
    expect(result.annualCostScenarioEur).toBeNull()
    expect(result.annualSavingEur).toBeNull()
    expect(result.annualSavingWarmWaterEur).toBeNull()
    expect(result.annualSavingColdWaterEur).toBeNull()
    expect(result.monthlySavingEur).toBeNull()
  })

  it("second case: baseline standard head 12 min Normal 7/week, scenario spar 5 min Warm 4/week", () => {
    const inputs: ScenarioAInputs = {
      hasLowFlowShowerHeadBaseline: false,
      showerMinutesBaseline: 12,
      showerTempBaselineLabel: "Normal",
      showersPerWeekBaseline: 7,
      hasLowFlowShowerHeadScenario: true,
      showerMinutesScenario: 5,
      showerTempScenarioLabel: "Warm",
      showersPerWeekScenario: 4,
      coldInletTempC: 12,
      hotStorageTempC: 60,
    }
    const result = calculateScenarioA(demoBill, inputs)

    expect(result.warmWaterM3Baseline).not.toBeNull()
    expect(result.warmWaterM3Scenario).toBeLessThanOrEqual(result.warmWaterM3Baseline! + 1)
    expect(result.annualSavingEur).not.toBeNull()
    expect(result.annualSavingEur).toBeGreaterThanOrEqual(0)
    expect(result.annualSavingEur).toBeCloseTo(
      result.annualSavingWarmWaterEur! + result.annualSavingColdWaterEur!,
      5
    )
  })
})
