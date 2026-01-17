import { Bill } from "@/lib/schema"

/**
 * Type for Gemini extraction field structure
 */
type GeminiField = {
  value_raw: string | null
  value_num: number | null
  page?: number
  confidence?: string
  evidence?: string
}

/**
 * Type for the raw Gemini extraction JSON
 */
type GeminiExtraction = {
  meta: {
    address?: GeminiField
    tenantName?: GeminiField
    billingPeriodStart?: GeminiField
    billingPeriodEnd?: GeminiField
    usageDays?: GeminiField
    buildingAreaM2Total?: GeminiField
    unitAreaM2?: GeminiField
  }
  costStatement: {
    sections?: Array<{
      title: string
      items: Array<{
        label: string
        totalCostEur?: GeminiField
        unitShareEur?: GeminiField
      }>
    }>
    categoryTotals?: Array<{
      category: string
      annualCostEur?: GeminiField
      annualPrepaymentEur?: GeminiField
      balanceEur?: GeminiField
    }>
    grandTotalAnnualCostEur?: GeminiField
    grandTotalAnnualPrepaymentEur?: GeminiField
    grandBalanceEur?: GeminiField
  }
}

/**
 * Helper to safely extract numeric value from Gemini field
 */
function getNum(field: GeminiField | null | undefined): number | null {
  if (!field) return null
  if (field.value_num !== null && field.value_num !== undefined && !isNaN(field.value_num)) {
    return field.value_num
  }
  return null
}

/**
 * Helper to safely extract string value from Gemini field
 */
function getStr(field: GeminiField | null | undefined): string | null {
  if (!field) return null
  if (field.value_raw && typeof field.value_raw === "string") {
    return field.value_raw.trim() || null
  }
  return null
}

/**
 * Convert DD.MM.YYYY date string to ISO YYYY-MM-DD format
 */
function convertDateToISO(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null
  // Match DD.MM.YYYY format
  const match = dateStr.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (match) {
    const [, day, month, year] = match
    return `${year}-${month}-${day}`
  }
  // If already ISO format, return as-is
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr
  }
  return null
}

/**
 * Normalise Gemini extraction JSON into BillSchema shape
 */
export function normaliseGeminiExtraction(raw: GeminiExtraction): Bill {
  const meta = raw.meta || {}
  const costStatement = raw.costStatement || {}

  // Build meta object
  const billingPeriodStart = convertDateToISO(getStr(meta.billingPeriodStart))
  const billingPeriodEnd = convertDateToISO(getStr(meta.billingPeriodEnd))
  const usageDays = getNum(meta.usageDays)
  const unitAreaM2 = getNum(meta.unitAreaM2)

  // Calculate total annual cost from category totals or grand total
  const grandTotalAnnualCostEur = getNum(costStatement.grandTotalAnnualCostEur) ?? 0

  // Extract category totals
  const categoryTotals =
    costStatement.categoryTotals?.map((cat) => ({
      category: cat.category as "KALTE_BK" | "HEIZKOSTEN" | "WASSERKOSTEN" | "KABELGEBUEHREN",
      annualCostEur: getNum(cat.annualCostEur),
      annualPrepaymentEur: getNum(cat.annualPrepaymentEur),
      balanceEur: getNum(cat.balanceEur),
    })) || []

  // Extract heating and water costs from category totals
  const heatingCategory = categoryTotals.find((c) => c.category === "HEIZKOSTEN")
  const waterCategory = categoryTotals.find((c) => c.category === "WASSERKOSTEN")
  const kalteBKCategory = categoryTotals.find((c) => c.category === "KALTE_BK")

  const heatingTotal = heatingCategory?.annualCostEur ?? 0
  const waterTotal = waterCategory?.annualCostEur ?? 0
  const kalteBKTotal = kalteBKCategory?.annualCostEur ?? 0

  // Build normalized bill
  const bill: Bill = {
    meta: {
      address: getStr(meta.address) || undefined,
      tenantName: getStr(meta.tenantName) || undefined,
      billingPeriodStart: billingPeriodStart || undefined,
      billingPeriodEnd: billingPeriodEnd || undefined,
      usageDays: usageDays || undefined,
      buildingAreaM2Total: getNum(meta.buildingAreaM2Total) || undefined,
      unitAreaM2: unitAreaM2 || undefined,
      // Keep legacy fields for compatibility
      periodStart: billingPeriodStart || undefined,
      periodEnd: billingPeriodEnd || undefined,
      livingAreaM2: unitAreaM2 || undefined,
    },
    costs: {
      totalAnnualEur: grandTotalAnnualCostEur,
      heating: {
        annualEurTotal: heatingTotal,
        // Variable/fixed split will be set from energyBreakdown if available
      },
      warmWater: waterTotal > 0
        ? {
            // Will be refined from energyBreakdown if available
            annualEurTotal: undefined, // Will be set from energyBreakdown
          }
        : undefined,
      coldWater: waterTotal > 0
        ? {
            annualEurTotal: waterTotal, // Fallback: use total water if split not available
            volumeM3: undefined,
          }
        : undefined,
      otherOperatingCostsAnnualEur: kalteBKTotal > 0 ? kalteBKTotal : undefined,
    },
    attachments: {
      costStatement: {
        sections:
          costStatement.sections?.map((section) => ({
            title: section.title,
            items: section.items.map((item) => ({
              label: item.label,
              totalCostEur: getNum(item.totalCostEur),
              unitShareEur: getNum(item.unitShareEur),
            })),
          })) || [],
        categoryTotals: categoryTotals.length > 0 ? categoryTotals : undefined,
        grandTotalAnnualCostEur: getNum(costStatement.grandTotalAnnualCostEur),
        grandTotalAnnualPrepaymentEur: getNum(costStatement.grandTotalAnnualPrepaymentEur),
        grandBalanceEur: getNum(costStatement.grandBalanceEur),
      },
    },
    assumptions: {
      defaultValues: {},
      confidence: {},
    },
  }

  return bill
}
