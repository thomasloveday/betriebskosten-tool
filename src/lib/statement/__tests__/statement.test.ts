import { describe, expect, it } from "vitest"
import { BLOCKS, LINE_COUNT, OTHER_COSTS, TOTAL, USAGE_TOTAL, WATER_FIXED, block } from "../statement"

describe("demo statement", () => {
  it("adds up to the flat's share on the 2024 statement", () => {
    expect(TOTAL).toBeCloseTo(1453.83, 1)
    expect(block("heating").total).toBeCloseTo(230.85, 2)
    expect(block("hotWater").total).toBeCloseTo(201.84, 2)
    expect(block("coldWater").total).toBeCloseTo(161.91, 2)
    expect(block("other").total).toBeCloseTo(859.23, 2)
    expect(LINE_COUNT).toBe(17)
  })

  it("splits each block into a usage and a fixed part", () => {
    for (const b of BLOCKS) expect(b.usage + b.fixed).toBeCloseTo(b.total, 9)
    expect(block("heating").usage).toBeCloseTo(76.28, 2)
    expect(block("hotWater").usage).toBeCloseTo(85.96, 2)
    expect(block("coldWater").usage).toBeCloseTo(133.24, 2)
    expect(USAGE_TOTAL).toBeCloseTo(295.48, 1)
    expect(WATER_FIXED).toBeCloseTo(144.55, 1)
  })

  it("compares the smoke alarm line with its own average, not the generic maintenance one", () => {
    const smoke = OTHER_COSTS.find((o) => o.key === "Wartung Rauchwarnmelder")!
    expect(smoke.avgPerM2).toBe(0.24)
  })

  it("combines the two insurances and keeps every line", () => {
    expect(OTHER_COSTS).toHaveLength(13)
    expect(OTHER_COSTS.find((o) => o.key === "Versicherungen")!.cost).toBeCloseTo(77.34, 2)
    const costs = OTHER_COSTS.map((o) => o.cost)
    expect(costs).toEqual([...costs].sort((a, b) => b - a))
  })
})
