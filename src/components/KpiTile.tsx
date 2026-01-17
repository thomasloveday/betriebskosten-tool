import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface KpiTileProps {
  label: string
  value: string
  description?: string
  valueColor?: "green" | "red" | "default"
}

export function KpiTile({ label, value, description, valueColor = "default" }: KpiTileProps) {
  const valueColorClass =
    valueColor === "green"
      ? "text-green-600 dark:text-green-500"
      : valueColor === "red"
      ? "text-red-600 dark:text-red-500"
      : ""

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className={cn("text-3xl font-bold tabular-nums", valueColorClass)}>{value}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
