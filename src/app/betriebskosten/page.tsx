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
      </div>

      {/* Steps hint */}
      <div className="flex items-center justify-center gap-3 text-sm text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-600">1</span>
          Abrechnung hochladen
        </span>
        <span className="text-neutral-300" aria-hidden>{"\u2192"}</span>
        <span className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-600">2</span>
          Abrechnung verstehen
        </span>
        <span className="text-neutral-300" aria-hidden>{"\u2192"}</span>
        <span className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-neutral-600">3</span>
          Sparpotenzial berechnen
        </span>
      </div>

      {/* Error Banner */}
      {error && (
        <ErrorBanner
          message={error}
          onLoadDemo={handleLoadDemo}
          onContinueWithoutUpload={handleContinueWithoutUpload}
        />
      )}

      {/* Upload Card (with Demo-Abrechnung laden next to upload) */}
      <UploadCard
        onFileSelect={handleFileSelect}
        onError={handleError}
        onLoadDemo={handleLoadDemo}
        isLoadingDemo={isLoadingDemo}
        notice="Der Upload eigener Dateien funktioniert noch nicht. Bitte nutze die Demo-Abrechnung laden-Option."
        privacyNote="Deine Datei wird nur zur Auswertung verarbeitet. Du kannst alle Daten jederzeit löschen."
      />

      {/* Model scope info */}
      <ModelScopeInfo variant="compact" />
    </div>
  )
}