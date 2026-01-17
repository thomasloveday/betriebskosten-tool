"use client"

import { AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface ErrorBannerProps {
  message: string
  onLoadDemo?: () => void
  onContinueWithoutUpload?: () => void
}

export function ErrorBanner({
  message,
  onLoadDemo,
  onContinueWithoutUpload,
}: ErrorBannerProps) {
  return (
    <Card className="border-destructive">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1 space-y-3">
            <p className="text-sm font-medium">{message}</p>
            <div className="flex flex-wrap gap-2">
              {onLoadDemo && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onLoadDemo}
                >
                  Demo-Abrechnung laden
                </Button>
              )}
              {onContinueWithoutUpload && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onContinueWithoutUpload}
                >
                  Ohne Upload fortfahren
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
