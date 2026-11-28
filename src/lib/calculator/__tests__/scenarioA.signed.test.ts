import { describe, it, expect } from "vitest"
import { demoBill } from "../../demoBill"
import { calculateScenarioA } from "../scenarioA"
import { excelDemoScenarioAInputs } from "../../demo/excelDemoFixture"

describe("calculateScenarioA signed savings", () => {
  it("reports a negative saving when the scenario uses more water", () => {
    const r = calculateScenarioA(demoBill, {
      ...excelDemoScenarioAInputs,
      hasLowFlowShowerHeadScenario: false,
      showerMinutesScenario: 15,
      showerTempScenarioLabel: "Warm",
      showersPerWeekScenario: 14,
    })
    expect(r.annualSavingEur).toBeLessThan(0)
    expect(r.annualSavingWarmWaterEur).toBeLessThan(0)
    expect(r.annualSavingColdWaterEur).toBeLessThan(0)
    expect(r.annualSavingEur).toBeCloseTo(r.annualSavingWarmWaterEur! + r.annualSavingColdWaterEur!, 5)
  })

  it("returns null outputs when the baseline has no showers", () => {
    const r = calculateScenarioA(demoBill, { ...excelDemoScenarioAInputs, showersPerWeekBaseline: 0 })
    expect(r.annualSavingEur).toBeNull()
  })

  it("never saves more than the water cost it applies to", () => {
    const r = calculateScenarioA(demoBill, { ...excelDemoScenarioAInputs, showersPerWeekScenario: 0 })
    expect(r.annualSavingWarmWaterEur!).toBeLessThanOrEqual(r.annualCostBaselineEur!)
    expect(r.annualSavingEur!).toBeLessThan(r.annualCostBaselineEur!)
  })
})
