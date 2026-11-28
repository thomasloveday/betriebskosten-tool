/**
 * One-time Excel → JSON exporter for demo baseline.
 * Reads docs/model/Betriebskosten_Verhaltensmodell_WBS70_v2.3_anonymised.xlsx
 * and writes src/lib/demo/billFromExcel.demo.json.
 * Run: npm run export:demo
 * The app does NOT parse Excel at runtime; this script generates a committed fixture.
 */

import * as XLSX from "xlsx"
import { readFileSync, writeFileSync, mkdirSync } from "fs"
import { dirname, join } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, "..")
const XLSX_PATH = join(ROOT, "docs/model/Betriebskosten_Verhaltensmodell_WBS70_v2.3_anonymised.xlsx")
const OUT_PATH = join(ROOT, "src/lib/demo/billFromExcel.demo.json")

function cellValue(ws, ref) {
  const c = ws[ref]
  if (!c) return undefined
  if (c.v !== undefined) return c.v
  return c.w
}

function num(ws, ref) {
  const v = cellValue(ws, ref)
  if (v === undefined || v === null) return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

function str(ws, ref) {
  const v = cellValue(ws, ref)
  if (v === undefined || v === null) return undefined
  return String(v).trim() || undefined
}

function getSheet(wb, name) {
  const exact = wb.Sheets[name]
  if (exact) return exact
  const lower = name.toLowerCase()
  const found = wb.SheetNames.find((n) => n.toLowerCase() === lower)
  return found ? wb.Sheets[found] : null
}

function main() {
  const buf = readFileSync(XLSX_PATH)
  const wb = XLSX.read(buf, { type: "buffer", cellDates: false })

  const billInputsSheet = getSheet(wb, "Bill Inputs")
  const scenarioASheet = getSheet(wb, "Scenario A - Shower")

  if (!billInputsSheet) throw new Error("Sheet 'Bill Inputs' not found. Names: " + wb.SheetNames.join(", "))
  if (!scenarioASheet) throw new Error("Sheet 'Scenario A - Shower' not found. Names: " + wb.SheetNames.join(", "))

  const BI = billInputsSheet
  const SA = scenarioASheet

  const billingYear = num(BI, "B6") ?? str(BI, "B6")
  const buildingAreaM2 = num(BI, "B7")
  const unitAreaM2 = num(BI, "B8")

  const heating = {
    totalCostBuildingEur: num(BI, "B12"),
    baseShare: num(BI, "B13"),
    variableShare: num(BI, "B14"),
    baseCostBuildingEur: num(BI, "B15"),
    variableCostBuildingEur: num(BI, "B16"),
    buildingConsumptionUnits: num(BI, "B17"),
    unitConsumptionUnits: num(BI, "B18"),
  }

  const warmWater = {
    totalCostBuildingEur: num(BI, "B22"),
    baseShare: num(BI, "B23"),
    variableShare: num(BI, "B24"),
    baseCostBuildingEur: num(BI, "B25"),
    variableCostBuildingEur: num(BI, "B26"),
    buildingConsumptionM3: num(BI, "B27"),
    unitConsumptionM3: num(BI, "B28"),
  }

  const coldWater = {
    wasteWaterBuildingEur: num(BI, "B32"),
    freshWaterBuildingEur: num(BI, "B33"),
    deviceRentBuildingEur: num(BI, "B34"),
    consumptionRecordingBuildingEur: num(BI, "B35"),
    buildingColdWaterM3: num(BI, "B36"),
    unitColdWaterM3: num(BI, "B37"),
    unitTotalWaterM3: num(BI, "B38"),
  }

  const otherCosts = []
  for (let row = 42; row <= 55; row++) {
    const A = BI["A" + row]
    const B = BI["B" + row]
    const C = BI["C" + row]
    const label = A && (A.v !== undefined || A.w !== undefined) ? (A.w ?? String(A.v ?? "").trim()) : undefined
    const buildingEur = B && typeof B.v === "number" ? B.v : (B && typeof B.v === "string" ? parseFloat(B.v) : undefined)
    const unitEur = C && typeof C.v === "number" ? C.v : (C && typeof C.v === "string" ? parseFloat(C.v) : undefined)
    if (label !== undefined && label !== "" && (Number.isFinite(buildingEur) || Number.isFinite(unitEur))) {
      otherCosts.push({ label, buildingEur: Number.isFinite(buildingEur) ? buildingEur : null, unitEur: Number.isFinite(unitEur) ? unitEur : null })
    }
  }

  const baseline = {
    hasLowFlow: str(SA, "B8") === "Ja",
    flowLMin: num(SA, "B9"),
    showerMinutes: num(SA, "B10"),
    tempLabel: str(SA, "B11"),
    tempC: num(SA, "B12"),
    showersPerWeek: num(SA, "B13"),
    coldInletTempC: num(SA, "B14"),
    hotStorageTempC: num(SA, "B15"),
  }

  const scenario = {
    hasLowFlow: str(SA, "B20") === "Ja",
    flowLMin: num(SA, "B21"),
    showerMinutes: num(SA, "B22"),
    tempLabel: str(SA, "B23"),
    tempC: num(SA, "B24"),
    showersPerWeek: num(SA, "B25"),
  }

  const expected = {
    warmWaterSavingsEur: num(SA, "D71"),
    coldWaterSavingsEur: num(SA, "D75"),
    totalSavingsEur: num(SA, "B77"),
    warmWaterBaselineEur: num(SA, "B71"),
    warmWaterScenarioEur: num(SA, "C71"),
    coldWaterBaselineEur: num(SA, "B75"),
    coldWaterScenarioEur: num(SA, "C75"),
  }

  const out = {
    meta: {
      billingYear: billingYear != null ? billingYear : undefined,
      buildingAreaM2: buildingAreaM2 ?? undefined,
      unitAreaM2: unitAreaM2 ?? undefined,
      tenantName: "Demo Nutzer",
      address: "Demo Adresse, Berlin",
      vorauszahlungenAnnualEur: 3045,
    },
    billInputs: {
      heating,
      warmWater,
      coldWater,
      otherCosts,
    },
    scenarioA: {
      baseline,
      scenario,
      showerWarmWaterShareOfTotal: 0.85,
    },
    expected,
  }

  mkdirSync(dirname(OUT_PATH), { recursive: true })
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2), "utf8")
  console.log("Wrote", OUT_PATH)
}

main()
