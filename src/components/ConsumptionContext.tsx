"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Droplets, Waves, Bath, ShowerHead, Flame, TrendingUp, TrendingDown, Minus } from "lucide-react"
import {
  getColdWaterComparisons,
  getWarmWaterComparisons,
  getHeatingComparisons,
} from "@/lib/consumptionContext"

interface ConsumptionContextProps {
  type: "coldWater" | "warmWater" | "heating"
  consumptionM3?: number | null
  consumptionUnits?: number | null
  livingAreaM2?: number | null
}

// Icon mapping for different comparison types
const getIcon = (label: string, type: string) => {
  if (label.includes("Schwimmbecken") || label.includes("Pool")) {
    return <Waves className="h-5 w-5 text-blue-500" />
  }
  if (label.includes("Badewanne")) {
    return <Bath className="h-5 w-5 text-cyan-500" />
  }
  if (label.includes("Dusche")) {
    return <ShowerHead className="h-5 w-5 text-blue-400" />
  }
  if (type === "coldWater" || type === "warmWater") {
    return <Droplets className="h-5 w-5 text-blue-500" />
  }
  if (type === "heating") {
    return <Flame className="h-5 w-5 text-orange-500" />
  }
  return null
}

// Extract comparison type for visual representation
const getComparisonType = (description: string): "above" | "below" | "average" | "neutral" => {
  if (description.includes("mehr als") || description.includes("über")) return "above"
  if (description.includes("weniger als") || description.includes("unter")) return "below"
  if (description.includes("ähnlich") || description.includes("Durchschnitt")) return "average"
  return "neutral"
}

export function ConsumptionContext({
  type,
  consumptionM3,
  consumptionUnits,
  livingAreaM2,
}: ConsumptionContextProps) {
  let comparisons: Array<{
    label: string
    value: number
    unit: string
    description: string
  }> = []

  if (type === "coldWater" && consumptionM3 != null && consumptionM3 > 0) {
    comparisons = getColdWaterComparisons(consumptionM3)
  } else if (type === "warmWater" && consumptionM3 != null && consumptionM3 > 0) {
    comparisons = getWarmWaterComparisons(consumptionM3)
  } else if (type === "heating" && consumptionUnits != null && consumptionUnits > 0) {
    comparisons = getHeatingComparisons(consumptionUnits, livingAreaM2 ?? null)
  }

  if (comparisons.length === 0) {
    return null
  }

  // Get main icon for the card
  const mainIcon = type === "coldWater" || type === "warmWater" 
    ? <Droplets className="h-6 w-6 text-blue-500" />
    : <Flame className="h-6 w-6 text-orange-500" />

  return (
    <Card className="bg-gradient-to-br from-muted/50 to-muted/30 border-2 border-muted shadow-sm">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          {mainIcon}
          <h4 className="text-base font-semibold">
            Was bedeutet das in der Praxis?
          </h4>
        </div>
        
        <div className="space-y-4">
          {comparisons.map((comp, idx) => {
            const compType = getComparisonType(comp.description)
            const icon = getIcon(comp.label, type)
            
            // Extract the main number from description for visual emphasis
            const numberMatch = comp.description.match(/(\d+[.,]?\d*)/)
            const mainNumber = numberMatch ? numberMatch[1] : null
            
            // For comparisons with averages, create a visual bar
            const hasComparison = comp.description.includes("Durchschnitt") || 
                                  comp.description.includes("Vergleich")
            
            // Calculate percentage for visual bars (for pool, bathtub comparisons)
            let visualPercentage: number | null = null
            if (comp.label.includes("Schwimmbecken") && comp.value < 1) {
              visualPercentage = comp.value * 100
            } else if (comp.label.includes("Badewanne") && comp.value < 1) {
              visualPercentage = comp.value * 100
            }

            return (
              <div key={idx} className="space-y-2">
                <div className="flex items-start gap-3">
                  {icon && (
                    <div className="mt-0.5 flex-shrink-0">
                      {icon}
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      {mainNumber && (
                        <span className="text-2xl font-bold tabular-nums text-foreground">
                          {mainNumber}
                        </span>
                      )}
                      {compType === "above" && (
                        <TrendingUp className="h-4 w-4 text-orange-500" />
                      )}
                      {compType === "below" && (
                        <TrendingDown className="h-4 w-4 text-green-500" />
                      )}
                      {compType === "average" && (
                        <Minus className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                    
                    <p className="text-sm leading-relaxed text-foreground">
                      {comp.description}
                    </p>
                    
                    {/* Visual progress bar for percentage-based comparisons */}
                    {visualPercentage !== null && visualPercentage > 0 && (
                      <div className="pt-2">
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all"
                            style={{ width: `${Math.min(visualPercentage, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {visualPercentage.toFixed(1)}% {comp.label.toLowerCase()}
                        </p>
                      </div>
                    )}
                    
                    {/* Visual comparison bar for average comparisons */}
                    {hasComparison && compType !== "neutral" && (() => {
                      // Extract ratio from description if available
                      let ratio = 1
                      const ratioMatch = comp.description.match(/(\d+[.,]?\d*)\s*×/)
                      if (ratioMatch) {
                        ratio = parseFloat(ratioMatch[1].replace(',', '.'))
                      } else if (comp.description.includes("%")) {
                        const percentMatch = comp.description.match(/(\d+[.,]?\d*)%/)
                        if (percentMatch) {
                          ratio = parseFloat(percentMatch[1].replace(',', '.')) / 100
                        }
                      }
                      
                      // Calculate visual representation (clamp between 0.3 and 1.7 for visibility)
                      const visualRatio = Math.max(0.3, Math.min(1.7, ratio))
                      const isAbove = ratio > 1
                      const barWidthPercent = isAbove 
                        ? 50 + (visualRatio - 1) * 30
                        : 50 - (1 - visualRatio) * 30
                      const barLeftPercent = isAbove ? 50 : 50 - barWidthPercent
                      
                      return (
                        <div className="pt-2 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Ihr Verbrauch</span>
                            <span className={`font-medium tabular-nums ${
                              compType === "above" ? "text-orange-600" : 
                              compType === "below" ? "text-green-600" : 
                              "text-blue-600"
                            }`}>
                              {compType === "above" ? "Über" : compType === "below" ? "Unter" : "Gleich"} dem Durchschnitt
                            </span>
                          </div>
                          <div className="h-4 w-full rounded-full bg-secondary/50 overflow-hidden relative border border-secondary">
                            {/* Average line marker (center) */}
                            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-foreground/40 transform -translate-x-1/2 z-10" />
                            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[9px] text-foreground font-bold z-20 bg-background px-1.5 rounded">
                              Ø
                            </div>
                            
                            {/* User's consumption bar */}
                            <div
                              className={`h-full transition-all rounded-full ${
                                compType === "above"
                                  ? "bg-gradient-to-r from-orange-400 to-orange-600"
                                  : compType === "below"
                                  ? "bg-gradient-to-r from-green-400 to-green-600"
                                  : "bg-gradient-to-r from-blue-400 to-blue-600"
                              }`}
                              style={{
                                width: `${barWidthPercent}%`,
                                marginLeft: `${barLeftPercent}%`,
                              }}
                            />
                          </div>
                        </div>
                      )
                    })()}
                    
                    {/* Visual icon repetition for countable items */}
                    {(comp.label.includes("Badewanne") || comp.label.includes("Dusche")) && comp.value >= 1 && comp.value < 20 && (
                      <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                        {Array.from({ length: Math.min(Math.round(comp.value), 10) }).map((_, i) => (
                          <div key={i} className="opacity-60">
                            {icon}
                          </div>
                        ))}
                        {comp.value > 10 && (
                          <span className="text-xs text-muted-foreground ml-1">
                            +{Math.round(comp.value - 10)} weitere
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
