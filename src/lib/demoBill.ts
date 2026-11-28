import { Bill, BillSchema } from "./schema"
import billFromExcelData from "./demo/billFromExcel.demo.json"
import { excelExportToBill } from "./demo/excelToBill"

/**
 * Demo bill for "Demo-Abrechnung laden" and tests.
 * Source: Excel workbook (docs/model/Betriebskosten_Verhaltensmodell_WBS70_v2.3_anonymised.xlsx).
 * Run: npm run export:demo to regenerate src/lib/demo/billFromExcel.demo.json.
 * The app does NOT parse Excel at runtime; it uses this committed JSON only.
 */
const excelExport = billFromExcelData as Parameters<typeof excelExportToBill>[0]
export const demoBill: Bill = BillSchema.parse(excelExportToBill(excelExport))
