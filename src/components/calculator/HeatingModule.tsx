"use client"

import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { HeatingInputs, HeatingTemperaturePreset } from "@/lib/calc/types"

interface HeatingModuleProps {
  inputs: HeatingInputs
  onChange: (inputs: HeatingInputs) => void
}

export function HeatingModule({ inputs, onChange }: HeatingModuleProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold mb-1">Heizung</h3>
        <p className="text-sm text-muted-foreground">
          Heizung ist oft nur teilweise verbrauchsabhängig. Wir rechnen nur den
          variablen Anteil.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Zieltemperatur</Label>
          <div className="flex gap-2">
            {([17, 20, 22] as HeatingTemperaturePreset[]).map((temp) => (
              <Button
                key={temp}
                type="button"
                variant={
                  inputs.targetTemperature === temp ? "default" : "outline"
                }
                onClick={() => onChange({ ...inputs, targetTemperature: temp })}
              >
                {temp}°
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="ventilation">Lüften</Label>
          <div className="flex items-center gap-2">
            <input
              id="ventilation"
              type="checkbox"
              checked={inputs.ventilationToggle}
              onChange={(e) =>
                onChange({ ...inputs, ventilationToggle: e.target.checked })
              }
              className="h-4 w-4 rounded border-input accent-primary"
            />
            <label
              htmlFor="ventilation"
              className="text-sm font-normal cursor-pointer"
            >
              Stoßlüften (richtiges Lüften)
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
