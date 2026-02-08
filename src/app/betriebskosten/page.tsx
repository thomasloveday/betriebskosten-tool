"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { UploadCard } from "@/components/UploadCard"
import { ErrorBanner } from "@/components/ErrorBanner"
import { billStore } from "@/lib/store"
import { ingestBill } from "@/lib/api"
import { Bill } from "@/lib/schema"
import { ModelScopeInfo } from "@/components/ModelScopeInfo"

export default function HomePage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoadingDemo, setIsLoadingDemo] = useState(false)

  const handleFileSelect = async (file: File) => {
    try {
      setError(null)
      // Process the uploaded file (validated against BillSchema)
      const bill = await ingestBill(file)
      // Save to store (already validated, safe to save)
      billStore.setBill(bill)
      // Navigate to bill page
      router.push("/betriebskosten/bill")
    } catch (err) {
      // ingestBill throws ApiError with user-friendly messages
      const message =
        err instanceof Error
          ? err.message
          : "Fehler beim Verarbeiten der Datei"
      throw new Error(message)
    }
  }

  const handleError = (errorMessage: string) => {
    setError(errorMessage)
  }

  const handleLoadDemo = useCallback(async () => {
    setError(null)
    setIsLoadingDemo(true)
    try {
      await billStore.loadDemoBill()
      const loaded = billStore.getBill()
      if (loaded) {
        router.push("/betriebskosten/bill")
      } else {
        setError("Demo konnte nicht geladen werden. Bitte versuche es erneut.")
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Demo-Abrechnung konnte nicht geladen werden."
      )
    } finally {
      setIsLoadingDemo(false)
    }
  }, [router])

  const handleContinueWithoutUpload = () => {
    setError(null)
    // Create a minimal bill structure for manual entry
    // The bill page will handle missing values gracefully
    const emptyBill: Bill = {
      meta: {},
      costs: {
        totalAnnualEur: 0,
        heating: {
          annualEurTotal: 0,
        },
      },
    }
    billStore.setBill(emptyBill)
    router.push("/betriebskosten/bill")
  }

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold">
          Betriebskosten verstehen. Sparpotenzial realistisch einschätzen.
        </h1>
        <p className="text-lg text-muted-foreground">
          Lade deine Betriebskostenabrechnung hoch und sieh, welche
          Verhaltensänderungen deine Kosten wirklich senken können.
        </p>
        <p className="text-sm text-muted-foreground">
          Viele Kosten sind nicht vollständig verbrauchsabhängig. Wir zeigen dir
          den Unterschied.
        </p>
      </div>

      {/* Model scope info */}
      <ModelScopeInfo variant="full" />

      {/* Error Banner */}
      {error && (
        <ErrorBanner
          message={error}
          onLoadDemo={handleLoadDemo}
          onContinueWithoutUpload={handleContinueWithoutUpload}
        />
      )}

      {/* Note: Upload not yet functional – use Demo-Abrechnung */}
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>Hinweis:</strong> Der Upload eigener Dateien funktioniert noch nicht. Bitte nutze die <strong>Demo-Abrechnung laden</strong>-Option.
      </p>

      {/* Upload Card (with Demo-Abrechnung laden next to upload) */}
      <UploadCard
        onFileSelect={handleFileSelect}
        onError={handleError}
        onLoadDemo={handleLoadDemo}
        isLoadingDemo={isLoadingDemo}
      />

      {/* Privacy Note */}
      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          Deine Datei wird nur zur Auswertung verarbeitet. Du kannst alle Daten
          jederzeit löschen.
        </p>
      </div>
    </div>
  )
}