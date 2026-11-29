/**
 * The calculator page's model: a shower routine today against a new one.
 * Yearly euros come from calculateScenarioA, the tested port of the spreadsheet model.
 * The monthly curve spreads those yearly figures over the months with the UK SAP 10.2
 * profile, so the months always add up to the year.
 */

import { demoBill } from "@/lib/demoBill"
import { DAYS, MONTH_DAYS, WATER_FIXED, block } from "@/lib/statement/statement"
import { calculateScenarioA } from "./scenarioA"
import type { ShowerTempLabel } from "./scenarioA.types"

export type Temp = "cool" | "normal" | "warm"
export type Routine = { lowFlow: boolean; minutes: number; perWeek: number; temp: Temp }
export type Lever = "lowFlow" | "minutes" | "perWeek" | "temp"

export const LEVERS: Lever[] = ["lowFlow", "minutes", "perWeek", "temp"]
export const TEMPS: Temp[] = ["cool", "normal", "warm"]
export const TEMP_C: Record<Temp, number> = { cool: 32, normal: 36, warm: 40 }
export const FLOW_L_PER_MIN = { low: 6, standard: 12 }

export const LIMITS = { minutes: [1, 30], perWeek: [0, 21] } as const

export const TODAY_DEFAULT: Routine = { lowFlow: true, minutes: 8, perWeek: 7, temp: "warm" }
export const NEW_DEFAULT: Routine = { lowFlow: true, minutes: 6, perWeek: 5, temp: "cool" }

/** Average mains water temperature in Berlin (BWB) and the hot water tank setting. */
export const COLD_INLET_C = 11.4
export const HOT_TANK_C = 60
/** Share of the flat's hot water assumed to go to showers, and the range shown as a band. */
export const SHOWER_SHARE = 0.85
export const SHOWER_SHARE_RANGE = [0.7, 0.95] as const

/** SAP 10.2 Appendix J: monthly factors for shower and other hot water use, and mains inlet temperature. */
const SHOWER_FACTOR = [1.035, 1.021, 1.007, 0.993, 0.979, 0.965, 0.965, 0.979, 0.993, 1.007, 1.021, 1.035]
const OTHER_FACTOR = [1.1, 1.06, 1.02, 0.98, 0.94, 0.9, 0.9, 0.94, 0.98, 1.02, 1.06, 1.1]
const INLET_C = [8.0, 8.2, 8.9, 11.2, 12.5, 13.9, 15.0, 14.5, 13.8, 12.3, 10.1, 8.4]

const LABEL: Record<Temp, ShowerTempLabel> = { cool: "Kühl", normal: "Normal", warm: "Warm" }

export type Saving = {
  /** Positive means the new routine costs less. */
  total: number
  hotWaterEur: number
  waterEur: number
  hotWaterM3: number
  /** All water, hot and cold, which is what fresh water and sewage are billed on. */
  waterM3: number
}

/** Yearly saving of `next` against `today`, or null when today has no showers to scale from. */
export function saving(today: Routine, next: Routine, share = SHOWER_SHARE): Saving | null {
  const r = calculateScenarioA(demoBill, {
    hasLowFlowShowerHeadBaseline: today.lowFlow,
    showerMinutesBaseline: today.minutes,
    showerTempBaselineLabel: LABEL[today.temp],
    showersPerWeekBaseline: today.perWeek,
    hasLowFlowShowerHeadScenario: next.lowFlow,
    showerMinutesScenario: next.minutes,
    showerTempScenarioLabel: LABEL[next.temp],
    showersPerWeekScenario: next.perWeek,
    coldInletTempC: COLD_INLET_C,
    hotStorageTempC: HOT_TANK_C,
    showerWarmWaterShareOfTotal: share,
  })
  if (r.annualSavingEur == null || r.warmWaterM3Saving == null || r.coldWaterM3Saving == null) return null
  return {
    total: r.annualSavingEur,
    hotWaterEur: r.annualSavingWarmWaterEur ?? 0,
    waterEur: r.annualSavingColdWaterEur ?? 0,
    hotWaterM3: r.warmWaterM3Saving,
    waterM3: r.warmWaterM3Saving + r.coldWaterM3Saving,
  }
}

export type LeverStep = { lever: Lever; changed: boolean; from: number; to: number; alone: number }
export type LeverBreakdown = { steps: LeverStep[]; total: number; sumAlone: number; min: number; max: number }

/**
 * Applies the changes one after another, like a waterfall, so the steps add up to the total.
 * `alone` is what each change would save by itself; the changes affect each other, so those
 * do not add up. `min` and `max` bound every value for a stable chart scale.
 */
export function leverBreakdown(today: Routine, next: Routine): LeverBreakdown | null {
  const total = saving(today, next)?.total
  if (total == null) return null
  let current = { ...today }
  let prev = 0
  const values = [0]
  const steps = LEVERS.map((lever) => {
    const changed = today[lever] !== next[lever]
    current = { ...current, [lever]: next[lever] }
    const to = saving(today, current)!.total
    const alone = saving(today, { ...today, [lever]: next[lever] })!.total
    values.push(to, alone)
    const step = { lever, changed, from: prev, to, alone }
    prev = to
    return step
  })
  const sumAlone = steps.reduce((s, x) => s + (x.changed ? x.alone : 0), 0)
  return { steps, total, sumAlone, min: Math.min(...values), max: Math.max(...values) }
}

const normalise = (xs: number[]) => {
  const sum = xs.reduce((s, x) => s + x, 0)
  return xs.map((x) => x / sum)
}
const cumulative = (xs: number[]) => {
  let c = 0
  return xs.map((x) => (c += x))
}
/** Hot share of a mixed shower: (shower − inlet) / (tank − inlet). */
const hotShare = (temp: Temp, inletC: number) => (TEMP_C[temp] - inletC) / (HOT_TANK_C - inletC)
const showerLitresPerWeek = (r: Routine) => (r.lowFlow ? FLOW_L_PER_MIN.low : FLOW_L_PER_MIN.standard) * r.minutes * r.perWeek

export type YearCurve = {
  /** Running water cost from January, today's routine and the new one, one value per month end. */
  today: number[]
  next: number[]
  /** Running cost of the new routine if showers take the low or high end of the hot water share. */
  bandLow: number[]
  bandHigh: number[]
  savingLow: number
  savingHigh: number
}

/** Water costs over the year, month by month, for today's routine and the new one. */
export function yearCurve(today: Routine, next: Routine): YearCurve | null {
  const s = saving(today, next)
  if (!s) return null
  const days = MONTH_DAYS
  const dayShare = days.map((d) => d / DAYS)
  const hotM3 = demoBill.attachments?.energyBreakdown?.warmWater?.consumptionM3 ?? 0
  const coldM3 = demoBill.attachments?.energyBreakdown?.coldWater?.consumptionM3 ?? 0

  // Split the billed volumes into showers and everything else, as calculateScenarioA does.
  const hToday = hotShare(today.temp, COLD_INLET_C)
  const hNext = hotShare(next.temp, COLD_INLET_C)
  const showerHot = hotM3 * SHOWER_SHARE
  const showerCold = (showerHot * (1 - hToday)) / hToday
  const hotFactor = (showerLitresPerWeek(next) * hNext) / (showerLitresPerWeek(today) * hToday)
  const coldFactor = (showerLitresPerWeek(next) * (1 - hNext)) / (showerLitresPerWeek(today) * (1 - hToday))
  const otherHot = hotM3 * (1 - SHOWER_SHARE)
  const otherCold = Math.max(0, coldM3 - showerCold)
  const otherHotByMonth = normalise(days.map((d, i) => d * OTHER_FACTOR[i]))

  const hotUsage = block("hotWater").usage
  const waterUsage = block("coldWater").usage

  const months = (r: Routine, shHot: number, shCold: number, hotEur: number, waterEur: number) => {
    // Colder mains water in winter means a larger hot share for the same shower.
    const hotProfile = normalise(days.map((d, i) => d * SHOWER_FACTOR[i] * hotShare(r.temp, INLET_C[i])))
    const coldProfile = normalise(days.map((d, i) => d * SHOWER_FACTOR[i] * (1 - hotShare(r.temp, INLET_C[i]))))
    const hot = days.map((_, i) => shHot * hotProfile[i] + otherHot * otherHotByMonth[i])
    const cold = days.map((_, i) => shCold * coldProfile[i] + otherCold * dayShare[i])
    const hotSum = hot.reduce((a, b) => a + b, 0)
    const allSum = hot.reduce((a, b, i) => a + b + cold[i], 0)
    return days.map((_, i) => WATER_FIXED * dayShare[i] + (hotEur * hot[i]) / hotSum + (waterEur * (hot[i] + cold[i])) / allSum)
  }

  const todayRun = cumulative(months(today, showerHot, showerCold, hotUsage, waterUsage))
  const nextRun = cumulative(
    months(next, showerHot * hotFactor, showerCold * coldFactor, hotUsage - s.hotWaterEur, waterUsage - s.waterEur),
  )
  const savingLow = saving(today, next, SHOWER_SHARE_RANGE[0])!.total
  const savingHigh = saving(today, next, SHOWER_SHARE_RANGE[1])!.total
  const scaled = (k: number) => todayRun.map((v, i) => v - (v - nextRun[i]) * k)
  return {
    today: todayRun,
    next: nextRun,
    bandLow: s.total === 0 ? nextRun : scaled(savingLow / s.total),
    bandHigh: s.total === 0 ? nextRun : scaled(savingHigh / s.total),
    savingLow,
    savingHigh,
  }
}
