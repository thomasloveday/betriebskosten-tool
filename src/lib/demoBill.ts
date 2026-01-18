import { Bill, BillSchema } from "./schema"
import demoBillData from "./demo/bill.demo.json"

/**
 * Full example bill data for demo/testing.
 * Includes detailed cost statement (Anlage 1) with all line items,
 * energy breakdown, and cost allocation.
 * 
 * Data is stored in bill.demo.json (anonymized, committed to git).
 * Private/original extraction files are kept separate and gitignored.
 */
export const demoBill: Bill = BillSchema.parse(demoBillData)
