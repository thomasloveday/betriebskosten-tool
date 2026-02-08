"use client"

import { useCallback, useState, useRef } from "react"
import { Upload, File, X, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { validateFile, formatFileSize, MAX_FILE_SIZE } from "@/lib/upload"

type UploadState = "idle" | "uploading" | "success" | "error"

interface UploadCardProps {
  onFileSelect: (file: File) => Promise<void>
  onError: (error: string) => void
  /** Optional: show "Demo-Abrechnung laden" next to upload (same card) */
  onLoadDemo?: () => Promise<void>
  isLoadingDemo?: boolean
  /** Optional inline notice shown below the card description (e.g. upload-not-ready hint). */
  notice?: string
  /** Optional privacy note shown at the bottom of the card. */
  privacyNote?: string
}

export function UploadCard({ onFileSelect, onError, onLoadDemo, isLoadingDemo, notice, privacyNote }: UploadCardProps) {
  const [state, setState] = useState<UploadState>("idle")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    async (file: File) => {
      const validation = validateFile(file)
      if (!validation.valid) {
        onError(validation.error || "Ungültige Datei")
        return
      }

      setSelectedFile(file)
      setState("uploading")

      try {
        await onFileSelect(file)
        setState("success")
      } catch (error) {
        setState("error")
        onError(
          error instanceof Error
            ? error.message
            : "Fehler beim Hochladen der Datei"
        )
      }
    },
    [onFileSelect, onError]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const file = e.dataTransfer.files[0]
      if (file) {
        handleFile(file)
      }
    },
    [handleFile]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleFile(file)
      }
      // Reset input so same file can be selected again
      e.target.value = ""
    },
    [handleFile]
  )

  const handleSelectFile = () => {
    fileInputRef.current?.click()
  }

  const handleTakePhoto = () => {
    cameraInputRef.current?.click()
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setState("idle")
  }

  const handleDemoClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      onLoadDemo?.()
    },
    [onLoadDemo]
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Betriebskostenabrechnung hochladen</CardTitle>
        <CardDescription>
          PDF oder Foto (JPG/PNG). Wir extrahieren nur relevante Zahlen.
        </CardDescription>
        {notice && (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            {notice}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Drag & Drop Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
            }
            ${state === "uploading" ? "pointer-events-none opacity-50" : ""}
          `}
        >
          {state === "idle" && !selectedFile && (
            <>
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm font-medium mb-2">
                Datei hier ablegen oder auswählen
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Maximale Größe: {MAX_FILE_SIZE / (1024 * 1024)}MB
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button onClick={handleSelectFile} variant="outline">
                  Datei auswählen
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTakePhoto}
                >
                  Foto aufnehmen
                </Button>
                {onLoadDemo && (
                  <Button
                    type="button"
                    onClick={handleDemoClick}
                    disabled={isLoadingDemo}
                    aria-busy={isLoadingDemo}
                  >
                    {isLoadingDemo ? "Lade…" : "Demo-Abrechnung laden"}
                  </Button>
                )}
              </div>
            </>
          )}

          {selectedFile && state !== "uploading" && (
            <div className="flex items-center justify-center gap-3">
              <File className="h-8 w-8 text-muted-foreground" />
              <div className="text-left flex-1">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRemoveFile}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {state === "uploading" && (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Wird ausgewertet …</p>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/*"
            onChange={handleFileInput}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileInput}
            className="hidden"
          />
        </div>
        {privacyNote && (
          <p className="pt-4 mt-4 border-t border-neutral-100 text-center text-xs text-muted-foreground">
            {privacyNote}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
