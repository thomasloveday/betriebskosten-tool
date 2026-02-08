interface ModelScopeInfoProps {
  variant?: "full" | "compact"
}

const canDo = [
  "Kostenverteilung deiner Abrechnung nachbilden (HeizkostenV-konform)",
  "Euro-Auswirkung von Duschverhalten-Änderungen schätzen",
  "Grund- vs. Verbrauchskosten transparent darstellen",
]

const cannotDo = [
  "Zukünftige Abrechnungen exakt vorhersagen",
  "Energiepreisänderungen berücksichtigen",
  "Komplexe Gebäudephysik modellieren",
  "Verhalten anderer Bewohner:innen einbeziehen",
  "Rechtliche Beratung zu Betriebskosten geben",
]

export function ModelScopeInfo({ variant = "full" }: ModelScopeInfoProps) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-4 space-y-3">
      {/* Header */}
      <p className="text-sm font-semibold text-neutral-700">
        Was dieses Tool kann und was nicht
      </p>

      {variant === "full" && (
        <p className="text-sm text-neutral-500">
          Dieses Tool schätzt, wie sich Verhaltensänderungen (z.&nbsp;B. Duschverhalten) auf deine
          jährlichen Betriebskosten auswirken. Die Umrechnung von Verhalten in Verbrauch basiert auf
          Annahmen und ist eine Schätzung, keine exakte Vorhersage.
        </p>
      )}

      {variant === "compact" && (
        <p className="text-sm text-neutral-500">
          Die Ergebnisse basieren auf Schätzungen und Annahmen, keine exakte Vorhersage.
        </p>
      )}

      {/* Can / Cannot lists */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Can do */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Das kann es</p>
          <ul className="space-y-1">
            {canDo.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-neutral-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Cannot do */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Das kann es nicht
          </p>
          <ul className="space-y-1">
            {cannotDo.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-neutral-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
