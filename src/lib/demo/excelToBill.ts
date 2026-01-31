/**
 * Maps the Excel export (billFromExcel.demo.json) to the app Bill schema.
 * Used only for demo loading; no Excel at runtime in the app.
 */

import type { Bill } from "../schema"

/** Vorauszahlungen (annual prepayments) for demo when not in Excel. Saldo = Vorauszahlungen - Gesamtkosten. */
const DEFAULT_VORAUSZAHLUNGEN_ANNUAL_EUR = 3045

export interface ExcelDemoExport {
  meta: {
    billingYear?: number | string
    buildingAreaM2?: number
    unitAreaM2?: number
    tenantName?: string
    address?: string
    /** Vorauszahlungen (Jahr) in EUR. Used for grandTotalAnnualPrepaymentEur and Saldo. */
    vorauszahlungenAnnualEur?: number
  }
  billInputs: {
    heating: {
      totalCostBuildingEur?: number
      baseShare?: number
      variableShare?: number
      baseCostBuildingEur?: number
      variableCostBuildingEur?: number
      buildingConsumptionUnits?: number
      unitConsumptionUnits?: number
    }
    warmWater: {
      totalCostBuildingEur?: number
      baseShare?: number
      variableShare?: number
      baseCostBuildingEur?: number
      variableCostBuildingEur?: number
      buildingConsumptionM3?: number
      unitConsumptionM3?: number
    }
    coldWater: {
      wasteWaterBuildingEur?: number
      freshWaterBuildingEur?: number
      deviceRentBuildingEur?: number
      consumptionRecordingBuildingEur?: number
      buildingColdWaterM3?: number
      unitColdWaterM3?: number
      unitTotalWaterM3?: number
    }
    otherCosts?: Array<{ label: string; buildingEur: number | null; unitEur: number | null }>
  }
}

function n(x: number | undefined | null): number {
  return typeof x === "number" && Number.isFinite(x) ? x : 0
}

export function excelExportToBill(data: ExcelDemoExport): Bill {
  const meta = data.meta ?? {}
  const buildingAreaM2 = n(meta.buildingAreaM2) || 1
  const unitAreaM2 = n(meta.unitAreaM2) || 0
  const year = meta.billingYear != null ? String(meta.billingYear) : "2024"
  const periodStart = `${year}-01-01`
  const periodEnd = `${year}-12-31`

  const h = data.billInputs?.heating ?? {}
  const ww = data.billInputs?.warmWater ?? {}
  const cw = data.billInputs?.coldWater ?? {}
  const otherCosts = data.billInputs?.otherCosts ?? []

  const heatingBaseEur =
    (unitAreaM2 / buildingAreaM2) * n(h.baseCostBuildingEur)
  const heatingVarEur =
    (n(h.unitConsumptionUnits) / (n(h.buildingConsumptionUnits) || 1)) *
    n(h.variableCostBuildingEur)
  const heatingTotalEur = heatingBaseEur + heatingVarEur
  const heatingVariableShare =
    heatingTotalEur > 0 ? heatingVarEur / heatingTotalEur : 0

  const wwBaseEur = (unitAreaM2 / buildingAreaM2) * n(ww.baseCostBuildingEur)
  const wwVarEur =
    (n(ww.unitConsumptionM3) / (n(ww.buildingConsumptionM3) || 1)) *
    n(ww.variableCostBuildingEur)
  const wwTotalEur = wwBaseEur + wwVarEur

  const buildingColdWaterM3 = n(cw.buildingColdWaterM3) || 1
  const coldWaterVariableBuildingEur =
    n(cw.wasteWaterBuildingEur) + n(cw.freshWaterBuildingEur)
  const coldWaterAreaBuildingEur =
    n(cw.deviceRentBuildingEur) + n(cw.consumptionRecordingBuildingEur)
  // Excel: sewage and cold water cost allocation use TOTAL water (KW+WW) per spec C19, C20
  const unitTotalWaterM3 = n(cw.unitTotalWaterM3) || n(cw.unitColdWaterM3)
  const cwVarEur =
    (unitTotalWaterM3 / buildingColdWaterM3) * coldWaterVariableBuildingEur
  const cwAreaEur =
    (unitAreaM2 / buildingAreaM2) * coldWaterAreaBuildingEur
  const coldWaterTotalEur = cwVarEur + cwAreaEur
  const unitColdWaterM3 = n(cw.unitColdWaterM3)
  const coldWaterUnitPricePerM3 =
    unitColdWaterM3 > 0 ? cwVarEur / unitColdWaterM3 : 0

  const otherOperatingCostsAnnualEur = otherCosts.reduce(
    (sum, o) => sum + n(o.unitEur),
    0
  )

  const totalAnnualEur =
    heatingTotalEur + wwTotalEur + coldWaterTotalEur + otherOperatingCostsAnnualEur

  const vorauszahlungenAnnualEur =
    typeof meta.vorauszahlungenAnnualEur === "number" && Number.isFinite(meta.vorauszahlungenAnnualEur)
      ? meta.vorauszahlungenAnnualEur
      : DEFAULT_VORAUSZAHLUNGEN_ANNUAL_EUR
  const grandTotalAnnualPrepaymentEur = vorauszahlungenAnnualEur
  const grandBalanceEur = grandTotalAnnualPrepaymentEur - totalAnnualEur

  const costStatementSections = [
    {
      title: "Sonstige Betriebskosten",
      items: otherCosts.map((o) => ({
        label: o.label,
        totalCostEur: n(o.buildingEur),
        unitShareEur: n(o.unitEur),
      })),
    },
  ]

  const categoryTotals = [
    { category: "KALTE_BK" as const, annualCostEur: otherOperatingCostsAnnualEur, annualPrepaymentEur: null, balanceEur: null },
    { category: "KABELGEBUEHREN" as const, annualCostEur: 0, annualPrepaymentEur: null, balanceEur: null },
    { category: "HEIZKOSTEN" as const, annualCostEur: heatingTotalEur, annualPrepaymentEur: null, balanceEur: null },
    { category: "WASSERKOSTEN" as const, annualCostEur: wwTotalEur + coldWaterTotalEur, annualPrepaymentEur: null, balanceEur: null },
  ]

  const wwConsumptionM3 = n(ww.unitConsumptionM3)
  const wwUnitPrice =
    wwConsumptionM3 > 0 ? wwVarEur / wwConsumptionM3 : 0

  const heatingConsumptionUnits = n(h.unitConsumptionUnits)
  const heatingUnitPrice =
    heatingConsumptionUnits > 0 ? heatingVarEur / heatingConsumptionUnits : 0

  return {
    meta: {
      address: meta.address ?? "Demo Adresse, Berlin",
      tenantName: meta.tenantName ?? "Demo Nutzer",
      billingPeriodStart: periodStart,
      billingPeriodEnd: periodEnd,
      usageDays: year === "2024" ? 366 : 365,
      buildingAreaM2Total: buildingAreaM2,
      unitAreaM2,
      periodStart,
      periodEnd,
      livingAreaM2: unitAreaM2,
    },
    costs: {
      totalAnnualEur,
      heating: {
        annualEurTotal: heatingTotalEur,
        annualEurVariable: heatingVarEur,
        annualEurFixed: heatingBaseEur,
        variableShare: heatingVariableShare,
      },
      warmWater: { annualEurTotal: wwTotalEur },
      coldWater: {
        annualEurTotal: coldWaterTotalEur,
        volumeM3: unitColdWaterM3,
      },
      otherOperatingCostsAnnualEur,
    },
    attachments: {
      costStatement: {
        sections: costStatementSections,
        categoryTotals,
        grandTotalAnnualCostEur: totalAnnualEur,
        grandTotalAnnualPrepaymentEur,
        grandBalanceEur,
      },
      energyBreakdown: {
        coldWater: {
          costEur: cwVarEur,
          consumptionM3: unitColdWaterM3,
          unitPriceEurPerM3: coldWaterUnitPricePerM3,
          rainWaterEur: 0,
          rainWaterRateEurPerM2: 0,
        },
        warmWater: {
          totalEur: wwTotalEur,
          baseEur: wwBaseEur,
          variableEur: wwVarEur,
          consumptionM3: wwConsumptionM3,
          unitPriceEurPerM3: wwUnitPrice,
        },
        heating: {
          totalEur: heatingTotalEur,
          baseEur: heatingBaseEur,
          variableEur: heatingVarEur,
          consumptionUnits: heatingConsumptionUnits,
          unitPriceEurPerUnit: heatingUnitPrice,
        },
      },
      costAllocation: {
        heating: {
          baseSharePct: (n(h.baseShare) * 100) || null,
          variableSharePct: (n(h.variableShare) * 100) || null,
          baseAllocation: "AREA_M2",
          variableAllocation: "METER_UNITS",
        },
        warmWater: {
          baseSharePct: (n(ww.baseShare) * 100) || null,
          variableSharePct: (n(ww.variableShare) * 100) || null,
          baseAllocation: "AREA_M2",
          variableAllocation: "M3",
        },
      },
      buildingInputs: {
        totalBuildingAreaM2: buildingAreaM2,
        apartmentAreaM2: unitAreaM2,
        hotWaterCostsBuildingEur: n(ww.totalCostBuildingEur),
        hotWaterBaseCostRatio: n(ww.baseShare) || 0.3,
        hotWaterConsumptionCostRatio: n(ww.variableShare) || 0.7,
        hotWaterVolumeBuildingM3: n(ww.buildingConsumptionM3),
        coldWaterVolumeBuildingM3: buildingColdWaterM3,
        sewageCostsBuildingEur: n(cw.wasteWaterBuildingEur),
        coldWaterCostsBuildingEur: n(cw.freshWaterBuildingEur),
        coldWaterMeterRentalBuildingEur: n(cw.deviceRentBuildingEur),
        coldWaterReadingCostsBuildingEur: n(cw.consumptionRecordingBuildingEur),
        totalWaterVolumeApartmentM3: unitTotalWaterM3,
        coldWaterVolumeApartmentM3: unitColdWaterM3,
      },
    },
    assumptions: {},
  }
}
