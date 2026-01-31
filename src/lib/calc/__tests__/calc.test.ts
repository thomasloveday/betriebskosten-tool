import { describe, it, expect } from "vitest"
import { Bill } from "../../schema"
import {
  calcWarmWaterSavings,
  calcColdWaterSavings,
  calcHeatingSavings,
  calcTotalSavings,
} from "../index"
import {
  CalculatorInputs,
  WarmWaterInputs,
  HeatingInputs,
} from "../types"

// Helper to create a minimal bill for testing
function createTestBill(overrides?: Partial<Bill>): Bill {
  const baseBill: Bill = {
    meta: {
      periodStart: "2023-01-01",
      periodEnd: "2023-12-31",
    },
    costs: {
      totalAnnualEur: 2000,
      heating: {
        annualEurTotal: 1000,
        annualEurVariable: 600, // 60% variable
        annualEurFixed: 400, // 40% fixed
        variableShare: 0.6,
      },
      warmWater: {
        annualEurTotal: 300,
      },
      coldWater: {
        annualEurTotal: 200,
        volumeM3: 50,
      },
    },
  }

  return { ...baseBill, ...overrides } as Bill
}

describe("calcWarmWaterSavings", () => {
  it("should return non-negative savings", () => {
    const inputs: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "standard",
      temperaturePreset: "mittel",
    }
    const bill = createTestBill()

    const result = calcWarmWaterSavings(inputs, bill)

    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.monthlyEur).toBeGreaterThanOrEqual(0)
  })

  it("should handle missing warm water data gracefully", () => {
    const inputs: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "spar",
      temperaturePreset: "kuehl",
    }
    const bill = createTestBill({
      costs: {
        ...createTestBill().costs,
        warmWater: undefined,
      },
    })

    expect(() => calcWarmWaterSavings(inputs, bill)).not.toThrow()
    const result = calcWarmWaterSavings(inputs, bill)
    expect(result.annualEur).toBeGreaterThanOrEqual(0)
  })

  it("should use different flow rates for different presets", () => {
    const inputsStandard: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "standard",
      temperaturePreset: "mittel",
    }
    const inputsSpar: WarmWaterInputs = {
      ...inputsStandard,
      flowPreset: "spar",
    }
    const bill = createTestBill()

    const resultStandard = calcWarmWaterSavings(inputsStandard, bill)
    const resultSpar = calcWarmWaterSavings(inputsSpar, bill)

    // Spar should use less water, so savings should be different
    expect(resultStandard.assumptions.flowRateLpm).toBeGreaterThan(
      resultSpar.assumptions.flowRateLpm
    )
  })
})

describe("calcColdWaterSavings", () => {
  it("should return non-negative savings", () => {
    const warmWaterInputs: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "standard",
      temperaturePreset: "mittel",
    }
    const bill = createTestBill()

    const result = calcColdWaterSavings({}, bill, warmWaterInputs)

    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.monthlyEur).toBeGreaterThanOrEqual(0)
  })

  it("should handle missing cold water data gracefully", () => {
    const warmWaterInputs: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "spar",
      temperaturePreset: "kuehl",
    }
    const bill = createTestBill({
      costs: {
        ...createTestBill().costs,
        coldWater: undefined,
      },
    })

    expect(() => calcColdWaterSavings({}, bill, warmWaterInputs)).not.toThrow()
    const result = calcColdWaterSavings({}, bill, warmWaterInputs)
    expect(result.annualEur).toBeGreaterThanOrEqual(0)
  })

  it("should derive savings from warm water inputs", () => {
    const warmWaterInputs: WarmWaterInputs = {
      showerMinutes: 10,
      showersPerWeek: 5,
      flowPreset: "standard",
      temperaturePreset: "mittel",
    }
    const bill = createTestBill()

    const result = calcColdWaterSavings({}, bill, warmWaterInputs)

    expect(result.assumptions.derivedFrom).toBe("warmWaterShower")
    expect(result.assumptions.coldWaterVolumeM3).toBeGreaterThan(0)
  })
})

describe("calcHeatingSavings", () => {
  it("should apply savings ONLY to variable share", () => {
    const inputs: HeatingInputs = {
      targetTemperature: 17,
      ventilationToggle: true,
    }
    const bill = createTestBill()

    const result = calcHeatingSavings(inputs, bill)

    // Verify that savings are calculated from variable EUR, not total
    const variableEur = bill.costs.heating.annualEurVariable!
    const totalEur = bill.costs.heating.annualEurTotal

    // Savings should be less than or equal to variable amount
    expect(result.annualEur).toBeLessThanOrEqual(variableEur)
    // Savings should definitely be less than total (since fixed portion is excluded)
    expect(result.annualEur).toBeLessThan(totalEur)

    // Verify assumption shows variable share
    expect(result.assumptions.variableShare).toBe(0.6)
    expect(result.assumptions.variableEur).toBe(600)
  })

  it("should not affect fixed costs", () => {
    const inputs: HeatingInputs = {
      targetTemperature: 17,
      ventilationToggle: true,
    }
    const bill = createTestBill()
    const fixedEur = bill.costs.heating.annualEurFixed!

    const result = calcHeatingSavings(inputs, bill)

    // Fixed costs should remain unchanged (600 variable + 400 fixed = 1000 total)
    // Savings should only come from the 600 variable portion
    // Even with 50% savings on variable, we'd save max 300, not 500
    const maxPossibleSavings = bill.costs.heating.annualEurVariable! * 0.5 // 50% cap
    expect(result.annualEur).toBeLessThanOrEqual(maxPossibleSavings)
    expect(result.annualEur).toBeLessThan(fixedEur + maxPossibleSavings)
  })

  it("should return non-negative savings", () => {
    const inputs: HeatingInputs = {
      targetTemperature: 20,
      ventilationToggle: false,
    }
    const bill = createTestBill()

    const result = calcHeatingSavings(inputs, bill)

    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.monthlyEur).toBeGreaterThanOrEqual(0)
  })

  it("should handle missing variable share gracefully", () => {
    const inputs: HeatingInputs = {
      targetTemperature: 17,
      ventilationToggle: true,
    }
    const bill = createTestBill({
      costs: {
        ...createTestBill().costs,
        heating: {
          annualEurTotal: 1000,
          // No variable/fixed split provided
        },
      },
    })

    expect(() => calcHeatingSavings(inputs, bill)).not.toThrow()
    const result = calcHeatingSavings(inputs, bill)
    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.assumptions.source).toBe("assumption")
  })

  it("should calculate higher savings for lower temperatures", () => {
    const bill = createTestBill()

    const result17 = calcHeatingSavings(
      { targetTemperature: 17, ventilationToggle: false },
      bill
    )
    const result20 = calcHeatingSavings(
      { targetTemperature: 20, ventilationToggle: false },
      bill
    )
    const result22 = calcHeatingSavings(
      { targetTemperature: 22, ventilationToggle: false },
      bill
    )

    // Lower temperature should yield higher savings (base is 20°C, so 17 saves most; 20/22 may both be 0)
    expect(result17.annualEur).toBeGreaterThan(result20.annualEur)
    expect(result17.annualEur).toBeGreaterThan(result22.annualEur)
  })

  it("should include ventilation savings when toggle is on", () => {
    const bill = createTestBill()

    const resultWithVentilation = calcHeatingSavings(
      { targetTemperature: 20, ventilationToggle: true },
      bill
    )
    const resultWithoutVentilation = calcHeatingSavings(
      { targetTemperature: 20, ventilationToggle: false },
      bill
    )

    expect(resultWithVentilation.annualEur).toBeGreaterThan(
      resultWithoutVentilation.annualEur
    )
  })
})

describe("calcTotalSavings", () => {
  it("should return non-negative total savings", () => {
    const inputs: CalculatorInputs = {
      warmWater: {
        showerMinutes: 10,
        showersPerWeek: 5,
        flowPreset: "standard",
        temperaturePreset: "mittel",
      },
      coldWater: {},
      heating: {
        targetTemperature: 20,
        ventilationToggle: false,
      },
    }
    const bill = createTestBill()

    const result = calcTotalSavings(inputs, bill)

    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.monthlyEur).toBeGreaterThanOrEqual(0)
  })

  it("should sum all module savings correctly", () => {
    const inputs: CalculatorInputs = {
      warmWater: {
        showerMinutes: 10,
        showersPerWeek: 5,
        flowPreset: "standard",
        temperaturePreset: "mittel",
      },
      coldWater: {},
      heating: {
        targetTemperature: 17,
        ventilationToggle: true,
      },
    }
    const bill = createTestBill()

    const result = calcTotalSavings(inputs, bill)

    const expectedTotal =
      result.breakdown.warmWater.annualEur +
      result.breakdown.coldWater.annualEur +
      result.breakdown.heating.annualEur

    expect(result.annualEur).toBeCloseTo(expectedTotal, 2)
  })

  it("should handle missing optional fields gracefully", () => {
    const inputs: CalculatorInputs = {
      warmWater: {
        showerMinutes: 10,
        showersPerWeek: 5,
        flowPreset: "spar",
        temperaturePreset: "kuehl",
      },
      coldWater: {},
      heating: {
        targetTemperature: 17,
        ventilationToggle: true,
      },
    }
    const bill = createTestBill({
      costs: {
        ...createTestBill().costs,
        warmWater: undefined,
        coldWater: undefined,
      },
    })

    expect(() => calcTotalSavings(inputs, bill)).not.toThrow()
    const result = calcTotalSavings(inputs, bill)
    expect(result.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.breakdown.warmWater.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.breakdown.coldWater.annualEur).toBeGreaterThanOrEqual(0)
    expect(result.breakdown.heating.annualEur).toBeGreaterThanOrEqual(0)
  })

  it("should include assumptions in result", () => {
    const inputs: CalculatorInputs = {
      warmWater: {
        showerMinutes: 10,
        showersPerWeek: 5,
        flowPreset: "standard",
        temperaturePreset: "mittel",
      },
      coldWater: {},
      heating: {
        targetTemperature: 20,
        ventilationToggle: false,
      },
    }
    const bill = createTestBill()

    const result = calcTotalSavings(inputs, bill)

    expect(result.assumptions).toBeDefined()
    expect(result.assumptions.warmWater).toBeDefined()
    expect(result.assumptions.coldWater).toBeDefined()
    expect(result.assumptions.heating).toBeDefined()
  })
})
