"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { ScenarioAInputs, ShowerTempLabel } from "@/lib/calculator/scenarioA.types"

const TEMP_OPTIONS: { value: ShowerTempLabel; label: string }[] = [
  { value: "Kühl", label: "Kühl" },
  { value: "Normal", label: "Normal" },
  { value: "Warm", label: "Warm" },
]

interface ScenarioAShowerModuleProps {
  inputs: ScenarioAInputs
  onChange: (inputs: ScenarioAInputs) => void
}

export function ScenarioAShowerModule({ inputs, onChange }: ScenarioAShowerModuleProps) {
  const update = (partial: Partial<ScenarioAInputs>) =>
    onChange({ ...inputs, ...partial })

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold mb-1">Szenario A: Duschen</h3>
        <p className="text-sm text-muted-foreground">
          Aktuelles Verhalten und Szenario vergleichen. Ersparnis aus dem
          Tabellenmodell.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="cold-temp">Kaltwasser-Zulauftemperatur (°C)</Label>
          <Input
            id="cold-temp"
            type="number"
            min={0}
            max={30}
            step={0.1}
            value={inputs.coldInletTempC}
            onChange={(e) =>
              update({ coldInletTempC: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
        <div>
          <Label htmlFor="hot-temp">Warmwasser-Speichertemperatur (°C)</Label>
          <Input
            id="hot-temp"
            type="text"
            inputMode="numeric"
            value={String(inputs.hotStorageTempC)}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "")
              if (raw === "") {
                update({ hotStorageTempC: 60 })
                return
              }
              const n = parseInt(raw, 10)
              if (!Number.isNaN(n)) update({ hotStorageTempC: Math.min(80, Math.max(40, n)) })
            }}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="shower-share">Duschanteil am Warmwasser (%)</Label>
        <p className="text-xs text-muted-foreground mb-1">
          Anteil des Warmwasserverbrauchs, der auf Duschen entfällt (Standard 85 %).
        </p>
        <Input
          id="shower-share"
          type="text"
          inputMode="numeric"
          value={String(Math.round(((inputs.showerWarmWaterShareOfTotal ?? 0.85) * 100)))}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "")
            if (raw === "") {
              update({ showerWarmWaterShareOfTotal: 0.85 })
              return
            }
            const pct = parseInt(raw, 10)
            if (!Number.isNaN(pct)) {
              const share = Math.min(100, Math.max(0, pct)) / 100
              update({ showerWarmWaterShareOfTotal: share })
            }
          }}
        />
      </div>
    </div>
  )
}
