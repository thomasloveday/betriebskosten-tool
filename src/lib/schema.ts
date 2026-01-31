import { z } from "zod"

// Meta information about the bill
export const BillMetaSchema = z.object({
  periodStart: z.string().optional(),
  periodEnd: z.string().optional(),
  livingAreaM2: z.number().positive().optional(),
  // Extended meta fields
  address: z.string().optional(),
  tenantName: z.string().optional(),
  billingPeriodStart: z.string().optional(),
  billingPeriodEnd: z.string().optional(),
  usageDays: z.number().nonnegative().optional(),
  buildingAreaM2Total: z.number().positive().optional(),
  unitAreaM2: z.number().positive().optional(),
})

// Heating costs with fixed/variable split
export const HeatingCostsSchema = z.object({
  annualEurTotal: z.number().nonnegative(),
  annualEurVariable: z.number().nonnegative().optional(),
  annualEurFixed: z.number().nonnegative().optional(),
  variableShare: z.number().min(0).max(1).optional(), // 0-1, e.g. 0.6 = 60%
})

// Warm water costs
export const WarmWaterCostsSchema = z.object({
  annualEurTotal: z.number().nonnegative().optional(),
})

// Cold water costs
export const ColdWaterCostsSchema = z.object({
  annualEurTotal: z.number().nonnegative().optional(),
  volumeM3: z.number().nonnegative().optional(),
})

// Main costs structure
export const BillCostsSchema = z.object({
  totalAnnualEur: z.number().nonnegative(),
  heating: HeatingCostsSchema,
  warmWater: WarmWaterCostsSchema.optional(),
  coldWater: ColdWaterCostsSchema.optional(),
  otherOperatingCostsAnnualEur: z.number().nonnegative().optional(),
})

// Cost statement line item
export const CostStatementItemSchema = z.object({
  label: z.string(),
  totalCostEur: z.number().nonnegative().nullable(),
  unitShareEur: z.number().nonnegative().nullable(),
})

// Cost statement section
export const CostStatementSectionSchema = z.object({
  title: z.string(),
  items: z.array(CostStatementItemSchema),
})

// Category type
export const CategoryTypeSchema = z.enum([
  "KALTE_BK",
  "HEIZKOSTEN",
  "WASSERKOSTEN",
  "KABELGEBUEHREN",
])

// Category total
export const CategoryTotalSchema = z.object({
  category: CategoryTypeSchema,
  annualCostEur: z.number().nonnegative().nullable(),
  annualPrepaymentEur: z.number().nonnegative().nullable(),
  balanceEur: z.number().nullable(), // Can be negative
})

// Cost statement (Anlage 1 / Einzelkostennachweis)
export const CostStatementSchema = z.object({
  sections: z.array(CostStatementSectionSchema).optional(),
  categoryTotals: z.array(CategoryTotalSchema).optional(),
  grandTotalAnnualCostEur: z.number().nonnegative().nullable().optional(),
  grandTotalAnnualPrepaymentEur: z.number().nonnegative().nullable().optional(),
  grandBalanceEur: z.number().nullable().optional(), // Can be negative
})

// Energy breakdown (detailed costs from Anlage 4)
export const ColdWaterBreakdownSchema = z.object({
  costEur: z.number().nonnegative(),
  consumptionM3: z.number().nonnegative(),
  unitPriceEurPerM3: z.number().nonnegative(),
  rainWaterEur: z.number().nonnegative(),
  rainWaterRateEurPerM2: z.number().nonnegative(),
})

export const WarmWaterBreakdownSchema = z.object({
  totalEur: z.number().nonnegative(),
  baseEur: z.number().nonnegative(),
  variableEur: z.number().nonnegative(),
  consumptionM3: z.number().nonnegative(),
  unitPriceEurPerM3: z.number().nonnegative(),
})

export const HeatingBreakdownSchema = z.object({
  totalEur: z.number().nonnegative(),
  baseEur: z.number().nonnegative(),
  variableEur: z.number().nonnegative(),
  consumptionUnits: z.number().nonnegative(),
  unitPriceEurPerUnit: z.number().nonnegative(),
})

export const VentilationHeatBreakdownSchema = z.object({
  totalEur: z.number().nonnegative(),
  rateEurPerM2: z.number().nonnegative(),
})

export const EnergyBreakdownSchema = z.object({
  coldWater: ColdWaterBreakdownSchema.optional(),
  warmWater: WarmWaterBreakdownSchema.optional(),
  heating: HeatingBreakdownSchema.optional(),
  ventilationHeat: VentilationHeatBreakdownSchema.optional(),
})

/**
 * When implementing extraction later, we must extract these percentages and bases from the bill / energy annex
 * (e.g., 50/50 split, Lüftungswärme 100% Fläche).
 */
export const AllocationBasisSchema = z.enum(["AREA_M2", "METER_UNITS", "M3"]).nullable()

export const CostAllocationHeatingSchema = z.object({
  baseSharePct: z.number().min(0).max(100).nullable(),
  variableSharePct: z.number().min(0).max(100).nullable(),
  baseAllocation: AllocationBasisSchema,
  variableAllocation: AllocationBasisSchema,
})

export const CostAllocationWarmWaterSchema = z.object({
  baseSharePct: z.number().min(0).max(100).nullable(),
  variableSharePct: z.number().min(0).max(100).nullable(),
  baseAllocation: AllocationBasisSchema,
  variableAllocation: AllocationBasisSchema,
})

export const CostAllocationVentilationHeatSchema = z.object({
  baseSharePct: z.number().min(0).max(100).nullable(),
  variableSharePct: z.number().min(0).max(100).nullable(),
  baseAllocation: AllocationBasisSchema,
  variableAllocation: z.null(),
})

export const CostAllocationSchema = z.object({
  heating: CostAllocationHeatingSchema.optional(),
  warmWater: CostAllocationWarmWaterSchema.optional(),
  ventilationHeat: CostAllocationVentilationHeatSchema.optional(),
})

// Assumptions and confidence (for transparency)
export const BillAssumptionsSchema = z.object({
  defaultValues: z.record(z.any()).optional(),
  confidence: z.record(z.number().min(0).max(1)).optional(), // per-field confidence 0-1
})

// Building-level inputs for Scenario A (Excel model). When present, Scenario A recalculates at building level.
export const BuildingInputsSchema = z.object({
  totalBuildingAreaM2: z.number().positive(),
  apartmentAreaM2: z.number().nonnegative(),
  hotWaterCostsBuildingEur: z.number().nonnegative(),
  hotWaterBaseCostRatio: z.number().min(0).max(1),
  hotWaterConsumptionCostRatio: z.number().min(0).max(1),
  hotWaterVolumeBuildingM3: z.number().nonnegative(),
  coldWaterVolumeBuildingM3: z.number().nonnegative(),
  sewageCostsBuildingEur: z.number().nonnegative(),
  coldWaterCostsBuildingEur: z.number().nonnegative(),
  coldWaterMeterRentalBuildingEur: z.number().nonnegative(),
  coldWaterReadingCostsBuildingEur: z.number().nonnegative(),
  totalWaterVolumeApartmentM3: z.number().nonnegative(),
  coldWaterVolumeApartmentM3: z.number().nonnegative(),
}).optional()

// Attachments (detailed breakdowns)
export const BillAttachmentsSchema = z.object({
  costStatement: CostStatementSchema.optional(),
  energyBreakdown: EnergyBreakdownSchema.optional(),
  costAllocation: CostAllocationSchema.optional(),
  buildingInputs: BuildingInputsSchema,
})

// Complete bill schema
export const BillSchema = z.object({
  meta: BillMetaSchema,
  costs: BillCostsSchema,
  attachments: BillAttachmentsSchema.optional(),
  assumptions: BillAssumptionsSchema.optional(),
})

// TypeScript types derived from schemas
export type BillMeta = z.infer<typeof BillMetaSchema>
export type HeatingCosts = z.infer<typeof HeatingCostsSchema>
export type WarmWaterCosts = z.infer<typeof WarmWaterCostsSchema>
export type ColdWaterCosts = z.infer<typeof ColdWaterCostsSchema>
export type BillCosts = z.infer<typeof BillCostsSchema>
export type CostStatementItem = z.infer<typeof CostStatementItemSchema>
export type CostStatementSection = z.infer<typeof CostStatementSectionSchema>
export type CategoryType = z.infer<typeof CategoryTypeSchema>
export type CategoryTotal = z.infer<typeof CategoryTotalSchema>
export type CostStatement = z.infer<typeof CostStatementSchema>
export type ColdWaterBreakdown = z.infer<typeof ColdWaterBreakdownSchema>
export type WarmWaterBreakdown = z.infer<typeof WarmWaterBreakdownSchema>
export type HeatingBreakdown = z.infer<typeof HeatingBreakdownSchema>
export type VentilationHeatBreakdown = z.infer<typeof VentilationHeatBreakdownSchema>
export type EnergyBreakdown = z.infer<typeof EnergyBreakdownSchema>
export type AllocationBasis = z.infer<typeof AllocationBasisSchema>
export type CostAllocationHeating = z.infer<typeof CostAllocationHeatingSchema>
export type CostAllocationWarmWater = z.infer<typeof CostAllocationWarmWaterSchema>
export type CostAllocationVentilationHeat = z.infer<typeof CostAllocationVentilationHeatSchema>
export type CostAllocation = z.infer<typeof CostAllocationSchema>
export type BuildingInputs = z.infer<typeof BuildingInputsSchema>
export type BillAttachments = z.infer<typeof BillAttachmentsSchema>
export type BillAssumptions = z.infer<typeof BillAssumptionsSchema>
export type Bill = z.infer<typeof BillSchema>

// Partial bill for updates (all fields optional)
export type PartialBill = Partial<Bill>
