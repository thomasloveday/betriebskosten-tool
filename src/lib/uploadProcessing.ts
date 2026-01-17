import { Bill } from "./schema"

/**
 * Process uploaded file and extract bill data by calling /api/ingest.
 * 
 * @param file The uploaded file
 * @returns Promise resolving to a Bill object
 */
export async function processUpload(file: File): Promise<Bill> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/ingest", {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const errorMessage =
      errorData.error || "Fehler beim Verarbeiten der Datei"
    throw new Error(errorMessage)
  }

  const bill: Bill = await response.json()
  return bill
}
