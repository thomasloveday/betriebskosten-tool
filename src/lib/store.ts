import { Bill, BillSchema, PartialBill } from "./schema"

const STORAGE_KEY = "betriebskosten_bill"

/**
 * Lightweight store that persists bill data to localStorage.
 * All operations are synchronous and safe for SSR (checking for window).
 */
class BillStore {
  /**
   * Get the current bill from localStorage, or null if none exists.
   */
  getBill(): Bill | null {
    if (typeof window === "undefined") {
      return null
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        return null
      }

      const parsed = JSON.parse(stored)
      // Validate with zod schema
      const result = BillSchema.safeParse(parsed)
      if (result.success) {
        return result.data
      } else {
        // If stored data is invalid, clear it
        console.warn("Invalid bill data in localStorage, clearing:", result.error)
        this.resetBill()
        return null
      }
    } catch (error) {
      console.error("Error reading bill from localStorage:", error)
      return null
    }
  }

  /**
   * Set bill data, merging with existing data if present.
   * Partial updates are supported - only provided fields will be updated.
   * If no current bill exists, the partial must be a complete bill.
   */
  setBill(partial: PartialBill | Bill): void {
    if (typeof window === "undefined") {
      return
    }

    try {
      const current = this.getBill()

      // Deep merge: if current exists, merge with partial; otherwise use partial as base
      const merged = current
        ? this.deepMerge(current, partial)
        : partial

      // Validate before storing - merged should be a complete Bill
      const result = BillSchema.safeParse(merged)
      if (result.success) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data))
      } else {
        console.error("Invalid bill data, not storing:", result.error)
        throw new Error("Invalid bill data")
      }
    } catch (error) {
      console.error("Error storing bill to localStorage:", error)
      throw error
    }
  }

  /**
   * Load the demo bill into the store (async, lazy-loaded).
   * Clears existing data first, validates via JSON round-trip, then stores.
   */
  async loadDemoBill(): Promise<void> {
    this.resetBill()
    const { demoBill } = await import("./demoBill")
    const result = BillSchema.safeParse(demoBill)
    if (!result.success) {
      console.error("Demo bill validation failed:", result.error)
      throw new Error("Demo-Daten sind ungültig. Bitte Seite neu laden.")
    }
    const forStorage = JSON.stringify(result.data)
    const parsed = JSON.parse(forStorage) as unknown
    const revalidate = BillSchema.safeParse(parsed)
    if (!revalidate.success) {
      console.error("Demo round-trip validation failed:", revalidate.error)
      throw new Error("Demo-Daten konnten nicht gespeichert werden.")
    }
    if (typeof window === "undefined") return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(revalidate.data))
    } catch {
      throw new Error("Speicher fehlgeschlagen (z. B. Privater Modus).")
    }
  }

  /**
   * Reset/clear the bill from localStorage.
   */
  resetBill(): void {
    if (typeof window === "undefined") {
      return
    }

    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error("Error clearing bill from localStorage:", error)
    }
  }

  /**
   * Deep merge helper for nested objects.
   * Arrays and primitives are replaced, objects are merged recursively.
   */
  private deepMerge<T extends Record<string, any>>(
    target: T,
    source: Partial<T>
  ): T {
    const result = { ...target }

    for (const key in source) {
      if (source[key] === null || source[key] === undefined) {
        // Explicit null/undefined means remove/clear the field
        delete result[key]
      } else if (
        typeof source[key] === "object" &&
        !Array.isArray(source[key]) &&
        source[key] !== null &&
        typeof target[key] === "object" &&
        !Array.isArray(target[key]) &&
        target[key] !== null
      ) {
        // Recursively merge nested objects
        result[key] = this.deepMerge(target[key], source[key] as any)
      } else {
        // Replace primitives, arrays, or new object values
        result[key] = source[key] as T[Extract<keyof T, string>]
      }
    }

    return result
  }
}

// Export a singleton instance
export const billStore = new BillStore()
