/**
 * Scenario A (Shower behaviour) calculator.
 * Ports logic from workbook "Scenario A - Shower" and "Bill Inputs".
 * Pure function: no side effects, no Excel at runtime.
 */

import { Bill } from "../schema"
import type { ScenarioAInputs, ScenarioAOutputs, ShowerTempLabel } from "./scenarioA.types"

const FLOW_LOW_LPM = 6
const FLOW_STANDARD_LPM = 12

const TEMP_BY_LABEL: Record<ShowerTempLabel, number> = {
  Kühl: 32,
  Normal: 36,
  Warm: 40,
}

const DEFAULT_SHOWER_WARM_WATER_SHARE = 0.85

function tempFromLabel(label: ShowerTempLabel): number {
  return TEMP_BY_LABEL[label] ?? 36
}

function flowLpm(hasLowFlow: boolean): number {
  return hasLowFlow ? FLOW_LOW_LPM : FLOW_STANDARD_LPM
}

/** Warm water share of mixed water: (T_shower - T_cold) / (T_hot - T_cold), clamped to [0, 1]. */
function warmWaterShare(
  showerTempC: number,
  coldInletTempC: number,
  hotStorageTempC: number
): number {
  const denom = hotStorageTempC - coldInletTempC
  if (denom <= 0) return 0
  const share = (showerTempC - coldInletTempC) / denom
  return Math.max(0, Math.min(1, share))
}

/** Null-safe outputs when bill data is missing. */
function nullOutputs(): ScenarioAOutputs {
  return {
    warmWaterM3Baseline: null,
    warmWaterM3Scenario: null,
    warmWaterM3Saving: null,
    coldWaterM3Baseline: null,
    coldWaterM3Scenario: null,
    coldWaterM3Saving: null,
    annualCostBaselineEur: null,
    annualCostScenarioEur: null,
    annualSavingEur: null,
    annualSavingWarmWaterEur: null,
    annualSavingColdWaterEur: null,
    monthlySavingEur: null,
  }
}

/**
 * Calculate Scenario A (shower behaviour) savings.
 * Uses unit-level data from bill; when building totals are missing, unit-only reallocation is used.
 */
export function calculateScenarioA(
  bill: Bill,
  inputs: ScenarioAInputs
): ScenarioAOutputs {
  const wwBill =
    bill.attachments?.energyBreakdown?.warmWater?.consumptionM3 ?? null
  const kwBill =
    bill.attachments?.energyBreakdown?.coldWater?.consumptionM3 ?? null

  if (wwBill == null || wwBill < 0 || kwBill == null || kwBill < 0) {
    return nullOutputs()
  }

  const showerShare =
    inputs.showerWarmWaterShareOfTotal ?? DEFAULT_SHOWER_WARM_WATER_SHARE
  const coldC = inputs.coldInletTempC
  const hotC = inputs.hotStorageTempC

  const tempBaseline = tempFromLabel(inputs.showerTempBaselineLabel)
  const tempScenario = tempFromLabel(inputs.showerTempScenarioLabel)
  const wwShareBaseline = warmWaterShare(tempBaseline, coldC, hotC)
  const wwShareScenario = warmWaterShare(tempScenario, coldC, hotC)

  const flowBaseline = flowLpm(inputs.hasLowFlowShowerHeadBaseline)
  const flowScenario = flowLpm(inputs.hasLowFlowShowerHeadScenario)

  const mixedWeekBaseline =
    flowBaseline *
    inputs.showerMinutesBaseline *
    inputs.showersPerWeekBaseline
  const mixedWeekScenario =
    flowScenario *
    inputs.showerMinutesScenario *
    inputs.showersPerWeekScenario

  const wwWeekBaseline = mixedWeekBaseline * wwShareBaseline
  const wwWeekScenario = mixedWeekScenario * wwShareScenario

  // Without any baseline shower volume there is nothing to scale from.
  if (wwWeekBaseline <= 0) return nullOutputs()

  const wwFactor = wwWeekScenario / wwWeekBaseline

  const wwNew =
    wwBill * showerShare * wwFactor + wwBill * (1 - showerShare)
  const wwSaving = wwBill - wwNew

  // Excel B49: cold water in showers (baseline) = hotWaterFromBill * SHOWER_SHARE * (1 - ratio) / ratio
  const baselineShowerWw = wwBill * showerShare
  const baselineShowerMixed =
    wwShareBaseline > 0 ? baselineShowerWw / wwShareBaseline : 0
  const baselineShowerKw = baselineShowerMixed * (1 - wwShareBaseline)
  const otherKw = kwBill - baselineShowerKw

  // Excel B50: cold water in showers (scenario) = hotWaterFromBill * SHOWER_SHARE * wwFactor * (1 - ratioScenario) / ratioScenario
  const scenarioShowerWw = wwBill * showerShare * wwFactor
  const scenarioShowerKw =
    wwShareScenario > 0
      ? scenarioShowerWw * (1 - wwShareScenario) / wwShareScenario
      : 0
  const kwNew = scenarioShowerKw + otherKw
  const kwSaving = kwBill - kwNew

  const totalWaterFromBill = kwBill + wwBill
  const newTotalWaterVolume = wwNew + kwNew

  const building = bill.attachments?.buildingInputs
  const wwBreakdown = bill.attachments?.energyBreakdown?.warmWater
  const kwBreakdown = bill.attachments?.energyBreakdown?.coldWater
  const wwBaseEur = wwBreakdown?.baseEur ?? 0
  const wwVarEur = wwBreakdown?.variableEur ?? 0
  const wwTotalEur = wwBreakdown?.totalEur ?? wwBaseEur + wwVarEur
  const kwCostEur = kwBreakdown?.costEur ?? 0

  let baselineWwCost = wwTotalEur
  let scenarioWwCost: number
  let baselineKwCost = kwCostEur
  let scenarioKwCost: number

  if (building && building.hotWaterVolumeBuildingM3 > 0 && building.coldWaterVolumeBuildingM3 > 0) {
    // Excel: recalculate building totals, then apartment share
    const areaRatio = building.apartmentAreaM2 / building.totalBuildingAreaM2
    const wwBaseRatio = building.hotWaterBaseCostRatio
    const wwVarRatio = building.hotWaterConsumptionCostRatio

    const hotWaterVolumeBuildingScenario = building.hotWaterVolumeBuildingM3 - wwSaving
    const hotWaterCostsBuildingScenario =
      hotWaterVolumeBuildingScenario *
      (building.hotWaterCostsBuildingEur / building.hotWaterVolumeBuildingM3)
    const hotWaterBaseCostsBuildingScenario = hotWaterCostsBuildingScenario * wwBaseRatio
    const hotWaterConsumptionCostsBuildingScenario = hotWaterCostsBuildingScenario * wwVarRatio

    const hotWaterBaseCostsApartmentScenario = hotWaterBaseCostsBuildingScenario * areaRatio
    const hotWaterConsumptionCostsApartmentScenario =
      hotWaterVolumeBuildingScenario > 0
        ? hotWaterConsumptionCostsBuildingScenario * (wwNew / hotWaterVolumeBuildingScenario)
        : 0
    scenarioWwCost = hotWaterBaseCostsApartmentScenario + hotWaterConsumptionCostsApartmentScenario

    // Cold water: B65/C65 total water building, C66 scenario costs, B73/C73 apartment volume-based, B74/C74 fixed
    const totalWaterBuildingBaseline = building.coldWaterVolumeBuildingM3
    const totalWaterBuildingScenario =
      totalWaterBuildingBaseline - (building.totalWaterVolumeApartmentM3 - newTotalWaterVolume)
    const sewageAndColdWaterCostsBuildingBaseline =
      building.sewageCostsBuildingEur + building.coldWaterCostsBuildingEur
    const sewageAndColdWaterCostsBuildingScenario =
      totalWaterBuildingScenario *
      (sewageAndColdWaterCostsBuildingBaseline / totalWaterBuildingBaseline)

    // B73: Cold water volume-based costs apartment (baseline) = sewage+cold building × (totalWaterApartment / coldWaterBuilding)
    const coldWaterVolumeBasedCostsApartmentBaseline =
      sewageAndColdWaterCostsBuildingBaseline *
      (building.totalWaterVolumeApartmentM3 / building.coldWaterVolumeBuildingM3)
    // C73: Cold water volume-based costs apartment (scenario) = C66 × (B54 / C65)
    const coldWaterVolumeBasedCostsApartmentScenario =
      totalWaterBuildingScenario > 0
        ? sewageAndColdWaterCostsBuildingScenario * (newTotalWaterVolume / totalWaterBuildingScenario)
        : 0
    // B74/C74: Cold water fixed costs (area-based, unchanged)
    const coldWaterFixedCostsApartment =
      areaRatio * (building.coldWaterMeterRentalBuildingEur + building.coldWaterReadingCostsBuildingEur)

    baselineKwCost = coldWaterVolumeBasedCostsApartmentBaseline + coldWaterFixedCostsApartment
    scenarioKwCost = coldWaterVolumeBasedCostsApartmentScenario + coldWaterFixedCostsApartment
  } else {
    baselineWwCost = wwTotalEur
    scenarioWwCost =
      wwBill > 0 ? wwBaseEur + wwVarEur * (wwNew / wwBill) : wwTotalEur
    baselineKwCost = kwCostEur
    scenarioKwCost = kwBill > 0 ? kwCostEur * (kwNew / kwBill) : kwCostEur
  }

  const annualCostBaselineEur = baselineWwCost + baselineKwCost
  const annualCostScenarioEur = scenarioWwCost + scenarioKwCost
  // Signed on purpose: a negative saving means the scenario costs more than the baseline.
  const annualSavingWarmWaterEur = baselineWwCost - scenarioWwCost
  const annualSavingColdWaterEur = baselineKwCost - scenarioKwCost
  const annualSavingEur =
    annualSavingWarmWaterEur + annualSavingColdWaterEur
  const monthlySavingEur = annualSavingEur / 12

  return {
    warmWaterM3Baseline: wwBill,
    warmWaterM3Scenario: wwNew,
    warmWaterM3Saving: wwSaving,
    coldWaterM3Baseline: kwBill,
    coldWaterM3Scenario: kwNew,
    coldWaterM3Saving: kwSaving,
    annualCostBaselineEur,
    annualCostScenarioEur,
    annualSavingEur,
    annualSavingWarmWaterEur,
    annualSavingColdWaterEur,
    monthlySavingEur,
  }
}
