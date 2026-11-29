import { describe, expect, it } from "vitest"
import billData from "@/lib/demo/billFromExcel.demo.json"
import { block } from "@/lib/statement/statement"
import { NEW_DEFAULT, TODAY_DEFAULT, leverBreakdown, saving, yearCurve } from "../showerPlan"

describe("saving", () => {
  it("matches the spreadsheet for the default routines", () => {
    const s = saving(TODAY_DEFAULT, NEW_DEFAULT)!
    expect(s.total).toBeCloseTo(billData.expected.totalSavingsEur, 6)
    expect(s.hotWaterEur).toBeCloseTo(billData.expected.warmWaterSavingsEur, 6)
    expect(s.waterEur).toBeCloseTo(billData.expected.coldWaterSavingsEur, 6)
  })

  it("is zero when nothing changes and negative when the new routine uses more", () => {
    expect(saving(TODAY_DEFAULT, TODAY_DEFAULT)!.total).toBeCloseTo(0, 9)
    expect(saving(TODAY_DEFAULT, { ...TODAY_DEFAULT, minutes: 12 })!.total).toBeLessThan(0)
  })

  it("returns null without showers today", () => {
    expect(saving({ ...TODAY_DEFAULT, perWeek: 0 }, NEW_DEFAULT)).toBeNull()
  })
})

describe("leverBreakdown", () => {
  it("adds up to the total and keeps unchanged levers flat", () => {
    const b = leverBreakdown(TODAY_DEFAULT, NEW_DEFAULT)!
    expect(b.steps.at(-1)!.to).toBeCloseTo(b.total, 9)
    const head = b.steps.find((s) => s.lever === "lowFlow")!
    expect(head.changed).toBe(false)
    expect(head.to - head.from).toBeCloseTo(0, 9)
    expect(b.min).toBeLessThanOrEqual(0)
    expect(b.max).toBeGreaterThanOrEqual(b.total)
  })

  it("shows that changes interact: alone they add up to more than together", () => {
    const b = leverBreakdown(TODAY_DEFAULT, NEW_DEFAULT)!
    expect(b.sumAlone).toBeGreaterThan(b.total)
  })
})

describe("yearCurve", () => {
  const c = yearCurve(TODAY_DEFAULT, NEW_DEFAULT)!

  it("ends at the yearly water costs, today and new", () => {
    const water = block("hotWater").total + block("coldWater").total
    expect(c.today.at(-1)).toBeCloseTo(water, 6)
    expect(c.today.at(-1)! - c.next.at(-1)!).toBeCloseTo(saving(TODAY_DEFAULT, NEW_DEFAULT)!.total, 6)
  })

  it("costs more in a winter month than in a summer month", () => {
    const jan = c.today[0]
    const jul = c.today[6] - c.today[5]
    expect(jan).toBeGreaterThan(jul * 1.05)
  })

  it("puts the new routine inside the band", () => {
    c.next.forEach((v, i) => {
      expect(v).toBeLessThanOrEqual(Math.max(c.bandLow[i], c.bandHigh[i]) + 1e-9)
      expect(v).toBeGreaterThanOrEqual(Math.min(c.bandLow[i], c.bandHigh[i]) - 1e-9)
    })
    expect(c.savingLow).toBeLessThan(c.savingHigh)
  })
})
