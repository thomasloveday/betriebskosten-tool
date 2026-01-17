import { Bill, BillSchema } from "./schema"

/**
 * API error with user-friendly message
 */
export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ApiError"
  }
}

/**
 * Client helper for calling /api/ingest to process uploaded bill files.
 * 
 * Validates the response against BillSchema using zod before returning.
 * 
 * @param file The uploaded file (PDF or image)
 * @returns Promise resolving to a validated Bill object
 * @throws ApiError if the request fails or response is invalid
 */
export async function ingestBill(file: File): Promise<Bill> {
  const formData = new FormData()
  formData.append("file", file)

  try {
    const response = await fetch("/api/ingest", {
      method: "POST",
      body: formData,
    })

    // Handle non-200 responses
    if (!response.ok) {
      let errorMessage = "Fehler beim Verarbeiten der Datei"

      try {
        const errorData = await response.json()
        if (errorData.error && typeof errorData.error === "string") {
          errorMessage = errorData.error
        }
      } catch {
        // If response is not JSON, use default message based on status
        if (response.status === 400) {
          errorMessage = "Ungültige Datei. Bitte überprüfe Format und Größe."
        } else if (response.status >= 500) {
          errorMessage = "Serverfehler. Bitte versuche es später erneut."
        }
      }

      throw new ApiError(errorMessage)
    }

    // Parse response as JSON
    const data = await response.json()

    // Validate against BillSchema using zod
    const validationResult = BillSchema.safeParse(data)

    if (!validationResult.success) {
      console.error("[api] Invalid bill data from server:", validationResult.error)
      throw new ApiError(
        "Ungültige Daten vom Server erhalten. Bitte versuche es erneut oder lade die Demo-Abrechnung."
      )
    }

    return validationResult.data
  } catch (error) {
    // Re-throw ApiError as-is
    if (error instanceof ApiError) {
      throw error
    }

    // Handle network errors and other unexpected errors
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new ApiError(
        "Netzwerkfehler. Bitte überprüfe deine Internetverbindung."
      )
    }

    // Fallback for unknown errors
    throw new ApiError(
      error instanceof Error
        ? error.message
        : "Unbekannter Fehler beim Verarbeiten der Datei"
    )
  }
}
