/**
 * Utility functions for formatting values in the UI
 */

/**
 * Format a number as EUR currency (de-DE locale).
 * Handles null/undefined gracefully.
 */
export function formatEur(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "—"
  }
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Format a monthly EUR amount with sensible rounding.
 * Rounds to 2 decimal places for consistency.
 * Handles null/undefined gracefully.
 */
export function formatMonthEur(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "—"
  }
  // Round to 2 decimal places for monthly amounts
  const rounded = Math.round(amount * 100) / 100
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rounded)
}

/**
 * Format a date string (YYYY-MM-DD) to German format
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return "—"
  }

  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date)
  } catch {
    return dateString
  }
}

/**
 * Format a date range (start and end dates).
 * Handles missing dates gracefully.
 */
export function formatDateRange(
  start?: string | null,
  end?: string | null
): string {
  if (!start && !end) {
    return "—"
  }
  if (start && end) {
    return `${formatDate(start)} – ${formatDate(end)}`
  }
  return formatDate(start || end || undefined)
}

/**
 * Format a percentage (0-1 to 0-100%)
 */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return "—"
  }
  return `${Math.round(value * 100)}%`
}

/**
 * Format volume in m³. Handles null/undefined gracefully.
 */
export function formatM3(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return "—"
  }
  return `${new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} m³`
}
