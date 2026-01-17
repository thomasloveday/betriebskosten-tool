import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tooltip } from "@/components/ui/tooltip"
import { formatEur, formatMonthEur } from "@/lib/format"
import { Info } from "lucide-react"

type InfluenceType = "beeinflussbar" | "teilweise" | "fix"

interface CostCardProps {
  title: string
  annualEur: number | null | undefined
  influenceType: InfluenceType
  tooltipText?: string
  viewMode?: "yearly" | "monthly"
}

const influenceConfig: Record<
  InfluenceType,
  { label: string; variant: "influenceable" | "partiallyInfluenceable" | "fixed" }
> = {
  beeinflussbar: {
    label: "Beeinflussbar",
    variant: "influenceable",
  },
  teilweise: {
    label: "Teilweise beeinflussbar",
    variant: "partiallyInfluenceable",
  },
  fix: {
    label: "Fix / kaum beeinflussbar",
    variant: "fixed",
  },
}

export function CostCard({
  title,
  annualEur,
  influenceType,
  tooltipText,
  viewMode = "yearly",
}: CostCardProps) {
  const config = influenceConfig[influenceType]
  const hasValue = annualEur !== null && annualEur !== undefined && !isNaN(annualEur)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <div className="flex items-center gap-2">
            {tooltipText && (
              <Tooltip content={tooltipText}>
                <Info className="h-4 w-4 text-muted-foreground" />
              </Tooltip>
            )}
            <Badge variant={config.variant}>{config.label}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {hasValue ? (
          <p className="text-2xl font-bold tabular-nums">
            {viewMode === "monthly" ? formatMonthEur((annualEur ?? 0) / 12) : formatEur(annualEur)}
          </p>
        ) : (
          <div className="space-y-1">
            <p className="text-2xl font-bold text-muted-foreground">—</p>
            <p className="text-xs text-muted-foreground">Bitte ergänzen</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
