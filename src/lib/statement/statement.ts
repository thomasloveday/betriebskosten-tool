import billData from "@/lib/demo/billFromExcel.demo.json"
import {
  AVG_COLD_WATER_L_PER_DAY,
  AVG_HEATING_HOT_WATER_EUR_PER_M2,
  AVG_HOT_WATER_L_PER_DAY,
  MIETERBUND_EUR_PER_M2_YEAR,
} from "./benchmarks"

/**
 * The demo statement as the pages show it, derived from the anonymised 2024 bill.
 * Every figure is the flat's share for the year, in euros, unless the name says otherwise.
 */

const { meta, billInputs } = billData
const h = billInputs.heating
const ww = billInputs.warmWater
const cw = billInputs.coldWater

export const YEAR = meta.billingYear
const isLeap = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)
/** Days in each month of the billing year. */
export const MONTH_DAYS = [31, isLeap(YEAR) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
export const DAYS = MONTH_DAYS.reduce((a, b) => a + b, 0)
export const UNIT_AREA_M2 = meta.unitAreaM2
export const BUILDING_AREA_M2 = meta.buildingAreaM2
/** The calculator and comparisons assume a one-person household. */
export const PERSONS = 1

const areaShare = UNIT_AREA_M2 / BUILDING_AREA_M2

export type BlockId = "other" | "heating" | "hotWater" | "coldWater"
export type CostBlock = { id: BlockId; total: number; usage: number; fixed: number }

const heatingFixed = h.baseCostBuildingEur * areaShare
const heatingUsage = h.variableCostBuildingEur * (h.unitConsumptionUnits / h.buildingConsumptionUnits)

const hotFixed = ww.baseCostBuildingEur * areaShare
const hotUsage = ww.variableCostBuildingEur * (ww.unitConsumptionM3 / ww.buildingConsumptionM3)

// Fresh water and sewage are billed per m³ of all water the flat used (hot and cold);
// meter rent and reading are split by floor area.
const waterPricePerM3 = (cw.wasteWaterBuildingEur + cw.freshWaterBuildingEur) / cw.buildingColdWaterM3
const coldUsage = waterPricePerM3 * cw.unitTotalWaterM3
const coldFixed = (cw.deviceRentBuildingEur + cw.consumptionRecordingBuildingEur) * areaShare

const otherTotal = billInputs.otherCosts.reduce((s, o) => s + o.unitEur, 0)

export const BLOCKS: CostBlock[] = [
  { id: "other", total: otherTotal, usage: 0, fixed: otherTotal },
  { id: "heating", total: heatingFixed + heatingUsage, usage: heatingUsage, fixed: heatingFixed },
  { id: "hotWater", total: hotFixed + hotUsage, usage: hotUsage, fixed: hotFixed },
  { id: "coldWater", total: coldFixed + coldUsage, usage: coldUsage, fixed: coldFixed },
]

export const block = (id: BlockId) => BLOCKS.find((b) => b.id === id)!

export const TOTAL = BLOCKS.reduce((s, b) => s + b.total, 0)
export const USAGE_TOTAL = BLOCKS.reduce((s, b) => s + b.usage, 0)
/** Water costs that stay the same whatever the tenant does. */
export const WATER_FIXED = hotFixed + coldFixed
/** Cost lines on the statement: the other costs plus heating, hot water and cold water. */
export const LINE_COUNT = billInputs.otherCosts.length + 3

export const HOT_WATER_M3 = ww.unitConsumptionM3
export const COLD_WATER_M3 = cw.unitColdWaterM3

/** The flat against public averages: heating and hot water per m², water per person and day. */
export const USAGE_COMPARISON = {
  heatingHotWaterPerM2: { value: (block("heating").total + block("hotWater").total) / UNIT_AREA_M2, avg: AVG_HEATING_HOT_WATER_EUR_PER_M2 },
  hotWaterLPerDay: { value: (HOT_WATER_M3 * 1000) / DAYS / PERSONS, avg: AVG_HOT_WATER_L_PER_DAY },
  coldWaterLPerDay: { value: (COLD_WATER_M3 * 1000) / DAYS / PERSONS, avg: AVG_COLD_WATER_L_PER_DAY },
}

export type OtherCost = { key: string; cost: number; perM2: number; avgPerM2: number }

const INSURANCES = ["Gebäudeversicherung", "Haftpflichtversicherung"]

/** Other costs per m², largest first, with the insurances combined as in the Mieterbund table. */
export const OTHER_COSTS: OtherCost[] = (() => {
  const rows = new Map<string, number>()
  for (const o of billInputs.otherCosts) {
    const key = INSURANCES.includes(o.label) ? "Versicherungen" : o.label
    rows.set(key, (rows.get(key) ?? 0) + o.unitEur)
  }
  return Array.from(rows, ([key, cost]) => {
    const avgPerM2 = MIETERBUND_EUR_PER_M2_YEAR[key]
    if (avgPerM2 === undefined) throw new Error(`No Mieterbund average for "${key}"`)
    return { key, cost, perM2: cost / UNIT_AREA_M2, avgPerM2 }
  }).sort((a, b) => b.cost - a.cost)
})()
