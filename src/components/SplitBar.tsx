import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatEur, formatMonthEur, formatPercent } from "@/lib/format"

interface SplitBarProps {
  variableEur: number | null | undefined
  fixedEur: number | null | undefined
  totalEur: number | null | undefined
  variableShare: number | null | undefined
  viewMode?: "yearly" | "monthly"
  baseAllocation?: string | null // e.g., "AREA_M2"
  variableAllocation?: string | null // e.g., "METER_UNITS" or "M3"
}

const allocationBasisLabels: Record<string, string> = {
  AREA_M2: "Fläche",
  METER_UNITS: "Verbrauch",
  M3: "Verbrauch",
}

export function SplitBar({
  variableEur,
  fixedEur,
  totalEur,
  variableShare,
  viewMode = "yearly",
  baseAllocation,
  variableAllocation,
}: SplitBarProps) {
  const hasSplit =
    variableEur !== null &&
    variableEur !== undefined &&
    fixedEur !== null &&
    fixedEur !== undefined &&
    !isNaN(variableEur) &&
    !isNaN(fixedEur)

  const hasShare = variableShare !== null && variableShare !== undefined && !isNaN(variableShare)

  // Calculate percentages if we have the split
  const varPercent = hasSplit && totalEur && totalEur > 0
    ? (variableEur! / totalEur) * 100
    : hasShare
    ? variableShare! * 100
    : null

  const fixedPercent = hasSplit && totalEur && totalEur > 0
    ? (fixedEur! / totalEur) * 100
    : hasShare
    ? (1 - variableShare!) * 100
    : null

  if (!hasSplit && !hasShare) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Heizung: Variabel vs. Fix</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            In deiner Abrechnung ist die Aufteilung nicht eindeutig. Du kannst sie
            unten ergänzen oder eine Standardannahme verwenden.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Heizung: Variabel vs. Fix</CardTitle>
        <CardDescription>
          Aufteilung der Heizkosten in verbrauchsabhängigen und festen Anteil
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stacked bar */}
        <div className="space-y-2">
          <div className="flex h-12 w-full overflow-hidden rounded-md border">
            {varPercent !== null && varPercent > 0 && (
              <div
                className="flex items-center justify-center bg-green-500 text-white transition-all"
                style={{ width: `${varPercent}%` }}
              >
                {varPercent >= 15 && (
                  <span className="text-xs font-medium">Variabel</span>
                )}
              </div>
            )}
            {fixedPercent !== null && fixedPercent > 0 && (
              <div
                className="flex items-center justify-center bg-gray-400 text-white transition-all"
                style={{ width: `${fixedPercent}%` }}
              >
                {fixedPercent >= 15 && (
                  <span className="text-xs font-medium">Fix</span>
                )}
              </div>
            )}
          </div>

          {/* Labels with values */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-green-500" />
                <span className="font-medium">Variabel</span>
              </div>
              {hasSplit && (
                <>
                  <p className="tabular-nums text-muted-foreground">
                    {viewMode === "monthly" ? formatMonthEur((variableEur ?? 0) / 12) : formatEur(variableEur)}
                  </p>
                  {varPercent !== null && (
                    <p className="text-xs text-muted-foreground">
                      {Math.round(varPercent)}%
                    </p>
                  )}
                </>
              )}
              {!hasSplit && hasShare && (
                <p className="text-xs text-muted-foreground">
                  {formatPercent(variableShare)} variabel
                </p>
              )}
              {variableAllocation && (
                <p className="text-xs text-muted-foreground">
                  ({allocationBasisLabels[variableAllocation] || variableAllocation})
                </p>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-gray-400" />
                <span className="font-medium">Fix</span>
              </div>
              {hasSplit && (
                <>
                  <p className="tabular-nums text-muted-foreground">
                    {viewMode === "monthly" ? formatMonthEur((fixedEur ?? 0) / 12) : formatEur(fixedEur)}
                  </p>
                  {fixedPercent !== null && (
                    <p className="text-xs text-muted-foreground">
                      {Math.round(fixedPercent)}%
                    </p>
                  )}
                </>
              )}
              {!hasSplit && hasShare && (
                <p className="text-xs text-muted-foreground">
                  {formatPercent(1 - variableShare!)} fix
                </p>
              )}
              {baseAllocation && (
                <p className="text-xs text-muted-foreground">
                  ({allocationBasisLabels[baseAllocation] || baseAllocation})
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Explanation */}
        <p className="text-xs text-muted-foreground">
          Ein Teil wird nach Verbrauch verteilt, ein Teil nach Fläche. Sparen wirkt
          nur auf den Verbrauchsanteil.
        </p>
      </CardContent>
    </Card>
  )
}
