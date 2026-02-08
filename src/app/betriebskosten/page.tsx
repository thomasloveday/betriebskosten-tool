"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UploadCard } from "@/components/UploadCard"
import { ErrorBanner } from "@/components/ErrorBanner"
import { billStore } from "@/lib/store"
import { ingestBill } from "@/lib/api"
import { Bill } from "@/lib/schema"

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

  const handleLoadDemo = async () => {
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
  }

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

      {/* Error Banner */}
      {error && (
        <ErrorBanner
          message={error}
          onLoadDemo={handleLoadDemo}
          onContinueWithoutUpload={handleContinueWithoutUpload}
        />
      )}

      {/* Upload Card */}
      <UploadCard onFileSelect={handleFileSelect} onError={handleError} />

      {/* Demo Card */}
      <Card>
        <CardHeader>
          <CardTitle>Ohne Datei testen</CardTitle>
          <CardDescription>
            Beispielwerte, um den Ablauf zu sehen (ideal für Präsentationen).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            onClick={handleLoadDemo}
            disabled={isLoadingDemo}
            aria-busy={isLoadingDemo}
          >
            {isLoadingDemo ? "Lade…" : "Demo-Abrechnung laden"}
          </Button>
        </CardContent>
      </Card>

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