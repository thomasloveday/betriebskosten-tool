"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { WarmWaterInputs, FlowPreset, TemperaturePreset } from "@/lib/calc/types"

interface WarmWaterModuleProps {
  inputs: WarmWaterInputs
  onChange: (inputs: WarmWaterInputs) => void
}

export function WarmWaterModule({ inputs, onChange }: WarmWaterModuleProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold mb-1">Warmwasser: Duschen</h3>
        <p className="text-sm text-muted-foreground">
          Wir schätzen daraus Wasser- und Energieverbrauch. Exakte Werte hängen
          von Anlage und Tarifen ab.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="showerMinutes">
            Duschdauer (Minuten)
          </Label>
          <Input
            id="showerMinutes"
            type="number"
            min="1"
            max="60"
            value={inputs.showerMinutes}
            onChange={(e) =>
              onChange({
                ...inputs,
                showerMinutes: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="showersPerWeek">Duschen pro Woche</Label>
          <Input
            id="showersPerWeek"
            type="number"
            min="0"
            max="14"
            value={inputs.showersPerWeek}
            onChange={(e) =>
              onChange({
                ...inputs,
                showersPerWeek: parseInt(e.target.value) || 0,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Durchfluss</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={inputs.flowPreset === "standard" ? "default" : "outline"}
              onClick={() => onChange({ ...inputs, flowPreset: "standard" })}
            >
              Standard
            </Button>
            <Button
              type="button"
              variant={inputs.flowPreset === "spar" ? "default" : "outline"}
              onClick={() => onChange({ ...inputs, flowPreset: "spar" })}
            >
              Sparduschkopf
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Temperatur</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={
                inputs.temperaturePreset === "warm" ? "default" : "outline"
              }
              onClick={() => onChange({ ...inputs, temperaturePreset: "warm" })}
            >
              Warm
            </Button>
            <Button
              type="button"
              variant={
                inputs.temperaturePreset === "mittel" ? "default" : "outline"
              }
              onClick={() =>
                onChange({ ...inputs, temperaturePreset: "mittel" })
              }
            >
              Mittel
            </Button>
            <Button
              type="button"
              variant={
                inputs.temperaturePreset === "kuehl" ? "default" : "outline"
              }
              onClick={() =>
                onChange({ ...inputs, temperaturePreset: "kuehl" })
              }
            >
              Eher kühl
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
