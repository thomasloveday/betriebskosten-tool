"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { SourceLink } from "@/components/SourceLink"
import { modelConstants } from "@/lib/sources-and-assumptions"
import type { ScenarioAInputs, ShowerTempLabel } from "@/lib/calculator/scenarioA.types"

const TEMP_OPTIONS: { value: ShowerTempLabel; label: string }[] = [
  { value: "Kühl", label: "Kühl" },
  { value: "Normal", label: "Normal" },
  { value: "Warm", label: "Warm" },
]

/** Map UI label to modelConstants.showerTemperatures key */
const SHOWER_TEMP_KEY: Record<ShowerTempLabel, "cool" | "normal" | "warm"> = {
  Kühl: "cool",
  Normal: "normal",
  Warm: "warm",
}

interface ScenarioAShowerModuleProps {
  inputs: ScenarioAInputs
  onChange: (inputs: ScenarioAInputs) => void
}

export function ScenarioAShowerModule({ inputs, onChange }: ScenarioAShowerModuleProps) {
  const update = (partial: Partial<ScenarioAInputs>) =>
    onChange({ ...inputs, ...partial })

  const baselineFlow = inputs.hasLowFlowShowerHeadBaseline ? modelConstants.flowRateSaving : modelConstants.flowRateNormal
  const scenarioFlow = inputs.hasLowFlowShowerHeadScenario ? modelConstants.flowRateSaving : modelConstants.flowRateNormal
  const baselineTemp = modelConstants.showerTemperatures[SHOWER_TEMP_KEY[inputs.showerTempBaselineLabel]]
  const scenarioTemp = modelConstants.showerTemperatures[SHOWER_TEMP_KEY[inputs.showerTempScenarioLabel]]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-4 rounded-lg border p-4">
          <h4 className="text-sm font-medium text-muted-foreground">Aktuell (Baseline)</h4>
          <div className="space-y-3">
            <div>
              <Label>Sparduschkopf?</Label>
              <div className="flex gap-2 mt-1">
                <Button
                  type="button"
                  size="sm"
                  variant={inputs.hasLowFlowShowerHeadBaseline ? "default" : "outline"}
                  onClick={() => update({ hasLowFlowShowerHeadBaseline: true })}
                >
                  Ja
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!inputs.hasLowFlowShowerHeadBaseline ? "default" : "outline"}
                  onClick={() => update({ hasLowFlowShowerHeadBaseline: false })}
                >
                  Nein
                </Button>
              </div>
              <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 mt-1.5">
                Durchfluss: {baselineFlow.value} {baselineFlow.unit} ({inputs.hasLowFlowShowerHeadBaseline ? "Sparduschkopf" : "Standard"})
                <SourceLink sourceId={baselineFlow.sourceId} />
              </p>
            </div>
            <div>
              <Label htmlFor="baseline-min">Duschdauer (Min)</Label>
              <Input
                id="baseline-min"
                type="text"
                inputMode="numeric"
                min={1}
                max={60}
                value={String(inputs.showerMinutesBaseline)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "")
                  if (raw === "") {
                    update({ showerMinutesBaseline: 0 })
                    return
                  }
                  const n = parseInt(raw, 10)
                  if (!Number.isNaN(n)) update({ showerMinutesBaseline: Math.min(60, Math.max(0, n)) })
                }}
              />
            </div>
            <div>
              <Label>Temperatur</Label>
              <div className="flex gap-1 flex-wrap">
                {TEMP_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={
                      inputs.showerTempBaselineLabel === opt.value
                        ? "default"
                        : "outline"
                    }
                    onClick={() => update({ showerTempBaselineLabel: opt.value })}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 mt-1.5">
                Duschtemperatur: ≈ {baselineTemp.value} {baselineTemp.unit} ({inputs.showerTempBaselineLabel})
                <SourceLink sourceId={baselineTemp.sourceId} />
              </p>
            </div>
            <div>
              <Label htmlFor="baseline-week">Duschen pro Woche</Label>
              <Input
                id="baseline-week"
                type="text"
                inputMode="numeric"
                min={0}
                max={14}
                value={String(inputs.showersPerWeekBaseline)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "")
                  if (raw === "") {
                    update({ showersPerWeekBaseline: 0 })
                    return
                  }
                  const n = parseInt(raw, 10)
                  if (!Number.isNaN(n)) update({ showersPerWeekBaseline: Math.min(14, Math.max(0, n)) })
                }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
          <h4 className="text-sm font-medium text-muted-foreground">Szenario</h4>
          <div className="space-y-3">
            <div>
              <Label>Sparduschkopf?</Label>
              <div className="flex gap-2 mt-1">
                <Button
                  type="button"
                  size="sm"
                  variant={inputs.hasLowFlowShowerHeadScenario ? "default" : "outline"}
                  onClick={() => update({ hasLowFlowShowerHeadScenario: true })}
                >
                  Ja
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={!inputs.hasLowFlowShowerHeadScenario ? "default" : "outline"}
                  onClick={() => update({ hasLowFlowShowerHeadScenario: false })}
                >
                  Nein
                </Button>
              </div>
              <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 mt-1.5">
                Durchfluss: {scenarioFlow.value} {scenarioFlow.unit} ({inputs.hasLowFlowShowerHeadScenario ? "Sparduschkopf" : "Standard"})
                <SourceLink sourceId={scenarioFlow.sourceId} />
              </p>
            </div>
            <div>
              <Label htmlFor="scenario-min">Duschdauer (Min)</Label>
              <Input
                id="scenario-min"
                type="text"
                inputMode="numeric"
                min={1}
                max={60}
                value={String(inputs.showerMinutesScenario)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "")
                  if (raw === "") {
                    update({ showerMinutesScenario: 0 })
                    return
                  }
                  const n = parseInt(raw, 10)
                  if (!Number.isNaN(n)) update({ showerMinutesScenario: Math.min(60, Math.max(0, n)) })
                }}
              />
            </div>
            <div>
              <Label>Temperatur</Label>
              <div className="flex gap-1 flex-wrap">
                {TEMP_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    size="sm"
                    variant={
                      inputs.showerTempScenarioLabel === opt.value
                        ? "default"
                        : "outline"
                    }
                    onClick={() => update({ showerTempScenarioLabel: opt.value })}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5 mt-1.5">
                Duschtemperatur: ≈ {scenarioTemp.value} {scenarioTemp.unit} ({inputs.showerTempScenarioLabel})
                <SourceLink sourceId={scenarioTemp.sourceId} />
              </p>
            </div>
            <div>
              <Label htmlFor="scenario-week">Duschen pro Woche</Label>
              <Input
                id="scenario-week"
                type="text"
                inputMode="numeric"
                min={0}
                max={14}
                value={String(inputs.showersPerWeekScenario)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "")
                  if (raw === "") {
                    update({ showersPerWeekScenario: 0 })
                    return
                  }
                  const n = parseInt(raw, 10)
                  if (!Number.isNaN(n)) update({ showersPerWeekScenario: Math.min(14, Math.max(0, n)) })
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
