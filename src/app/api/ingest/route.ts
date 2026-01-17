import { NextRequest, NextResponse } from "next/server"
import { Bill } from "@/lib/schema"
import { demoBill } from "@/lib/demoBill"
import { MAX_FILE_SIZE, ACCEPTED_TYPES } from "@/lib/upload"

/**
 * POST /api/ingest
 * 
 * Accepts an uploaded file (PDF or image) and returns a BillSchema response.
 * For now, this is a stub that returns demo bill data.
 * 
 * In the future, this will:
 * - Extract text from PDF/image
 * - Parse bill data into BillSchema
 * - Return extracted or partially extracted bill
 * 
 * TODO: When implementing extraction, also extract:
 * - Cost allocation splits (e.g. 50/50 Grundkosten/Verbrauchskosten for heating/warm water,
 *   Lüftungswärme 100% Fläche) - see attachments.costAllocation in schema
 * - Energy breakdown details (consumption, unit prices) - see attachments.energyBreakdown
 */
export async function POST(request: NextRequest) {
  try {
    // Parse form data
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { error: "Keine Datei hochgeladen" },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `Datei ist zu groß. Maximale Größe: ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
        },
        { status: 400 }
      )
    }

    // Validate file type
    const isValidType = ACCEPTED_TYPES.includes(file.type)
    const extension = file.name.split(".").pop()?.toLowerCase()
    const validExtensions = ["pdf", "jpg", "jpeg", "png", "heic", "heif"]
    const isValidExtension = extension && validExtensions.includes(extension)

    if (!isValidType && !isValidExtension) {
      return NextResponse.json(
        {
          error:
            "Nicht unterstütztes Format. Bitte PDF oder Bild (JPG/PNG) verwenden.",
        },
        { status: 400 }
      )
    }

    // For now, return demo bill as placeholder
    // TODO: Replace with actual extraction logic:
    // - Read file content (don't store on disk)
    // - Extract text (PDF parsing or OCR for images)
    // - Map extracted text to BillSchema
    // - Return parsed bill (may be partial)

    // Log file metadata only (not contents)
    console.log(
      `[ingest] Processing file: name=${file.name}, size=${file.size}, type=${file.type}`
    )

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Return demo bill mapped to BillSchema
    // In production, this would be the extracted bill data
    const responseBill: Bill = {
      ...demoBill,
      // You could add metadata here if needed, but keeping it clean for now
    }

    return NextResponse.json(responseBill, { status: 200 })
  } catch (error) {
    // Log error but don't expose internal details
    console.error("[ingest] Error processing upload:", error)

    return NextResponse.json(
      {
        error:
          "Fehler beim Verarbeiten der Datei. Bitte versuche es erneut oder lade die Demo-Abrechnung.",
      },
      { status: 500 }
    )
  }
}
