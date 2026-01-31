"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Collapsible } from "@/components/ui/collapsible"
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
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold mb-1">Szenario A: Duschen</h3>
        <p className="text-sm text-muted-foreground">
          Aktuelles Verhalten und Szenario vergleichen. Ersparnis aus dem
          Tabellenmodell.
        </p>
      </div>

      <p className="text-sm text-muted-foreground">
        Ihre Eingaben: Verhalten und Geräteausstattung für Aktuell und Szenario.
      </p>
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

      {/* Modellannahmen: Werte aus Quellen, anpassbar */}
      <div className="rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 p-4 space-y-4">
        <p className="text-sm font-medium text-muted-foreground">
          Modellannahmen (anpassbar) — Werte aus Quellen, Sie können sie bei Bedarf ändern.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Label htmlFor="cold-temp">Kaltwasser-Zulauftemperatur (°C)</Label>
              <SourceLink sourceId={modelConstants.coldWaterInletTemp.sourceId} />
            </div>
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
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Label htmlFor="hot-temp">Warmwasser-Speichertemperatur (°C)</Label>
              <SourceLink sourceId={modelConstants.hotWaterStorageTemp.sourceId} />
            </div>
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
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Label htmlFor="shower-share">Duschanteil am Warmwasser (%)</Label>
            <SourceLink sourceId={modelConstants.showerShareOfHotWater.sourceId} />
          </div>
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

      {/* Quellen für Szenario A — kompakt einklappbar */}
      <Collapsible
        title="Quellen für Szenario A"
        description="Durchflussraten, Temperaturen und Duschanteil — alle mit Verweisen auf die verwendeten Quellen."
        defaultOpen={false}
      >
        <ul className="space-y-3 text-sm">
          <li className="flex flex-wrap items-baseline gap-2">
            <span className="font-medium">Sparduschkopf-Durchflussrate:</span>
            <span className="text-muted-foreground">
              Standard {modelConstants.flowRateNormal.value} {modelConstants.flowRateNormal.unit},
              Sparduschkopf {modelConstants.flowRateSaving.value} {modelConstants.flowRateSaving.unit}
            </span>
            <SourceLink sourceId={modelConstants.flowRateNormal.sourceId} label="Standard" />
            <SourceLink sourceId={modelConstants.flowRateSaving.sourceId} label="Sparduschkopf" />
          </li>
          <li className="flex flex-wrap items-baseline gap-2">
            <span className="font-medium">Duschtemperatur:</span>
            <span className="text-muted-foreground">
              Kühl {modelConstants.showerTemperatures.cool.value}°C, Normal {modelConstants.showerTemperatures.normal.value}°C, Warm {modelConstants.showerTemperatures.warm.value}°C
            </span>
            <SourceLink sourceId={modelConstants.showerTemperatures.cool.sourceId} label="Kühl" />
            <SourceLink sourceId={modelConstants.showerTemperatures.normal.sourceId} label="Normal" />
            <SourceLink sourceId={modelConstants.showerTemperatures.warm.sourceId} label="Warm" />
          </li>
          <li className="flex flex-wrap items-baseline gap-2">
            <span className="font-medium">Kaltwasser-Zulauftemperatur:</span>
            <span className="text-muted-foreground">{modelConstants.coldWaterInletTemp.value} {modelConstants.coldWaterInletTemp.unit}</span>
            <SourceLink sourceId={modelConstants.coldWaterInletTemp.sourceId} />
          </li>
          <li className="flex flex-wrap items-baseline gap-2">
            <span className="font-medium">Warmwasser-Speichertemperatur:</span>
            <span className="text-muted-foreground">{modelConstants.hotWaterStorageTemp.value} {modelConstants.hotWaterStorageTemp.unit}</span>
            <SourceLink sourceId={modelConstants.hotWaterStorageTemp.sourceId} />
          </li>
          <li className="flex flex-wrap items-baseline gap-2">
            <span className="font-medium">Duschanteil am Warmwasser:</span>
            <span className="text-muted-foreground">{Math.round(modelConstants.showerShareOfHotWater.value * 100)} %</span>
            <SourceLink sourceId={modelConstants.showerShareOfHotWater.sourceId} />
          </li>
        </ul>
      </Collapsible>
    </div>
  )
}
