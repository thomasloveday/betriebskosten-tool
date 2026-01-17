"use client"

import { Card, CardContent } from "@/components/ui/card"

export function ColdWaterModule() {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold mb-1">Kaltwasser</h3>
        <p className="text-sm text-muted-foreground">
          Kaltwasser-Einsparungen werden aus dem Duschverhalten abgeleitet, da
          beim Duschen sowohl warmes als auch kaltes Wasser verwendet wird.
        </p>
      </div>
      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">
            Die Einsparungen werden automatisch basierend auf deinem
            Duschverhalten berechnet.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
