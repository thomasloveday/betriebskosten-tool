# UI SPEC

A) Global design system

Visual language
	•	Clean, calm, research-grade
	•	Lots of whitespace
	•	Soft surfaces, clear hierarchy, no clutter
	•	One accent colour used sparingly for “action” and “savings”
	•	Data visualisations minimal: one main chart per page

Typography
	•	Headings: large, slightly tight tracking
	•	Body: 16px baseline, strong line height
	•	Numbers: tabular numerals

Layout
	•	Max width: 1040px desktop, comfortable margins
	•	Mobile-first: stacked cards, sticky bottom CTA on Pages 2 and 3

Core components
	1.	Top nav
	•	Left: product name
	•	Right: “Demo laden”, “Datenschutz”, optional “Zurücksetzen”
	2.	Card
	•	Title, optional subtitle, content
	•	Consistent padding and corner radius
	3.	KPI tiles
	•	For totals and monthly equivalents
	4.	Cost category card
	•	Name, € total, tag (Beeinflussbar / Teilweise / Fix)
	•	Optional “Mehr erfahren” tooltip
	5.	Split visual
	•	Fixed vs variable bar (simple horizontal stacked bar)
	•	Labels with € and %
	6.	Edit drawer/modal
	•	Form fields with “Quelle: erkannt / manuell” hint
	7.	Assumption chips
	•	Small labelled chips that show defaults used

⸻

B) Page 1: Start + Upload

Purpose

Get users in fast, set expectations, offer demo, make privacy clear.

Layout
	•	Hero section
	•	Upload card
	•	Demo card
	•	Small privacy note

Hero content (German microcopy)

H1: Betriebskosten verstehen. Sparpotenzial realistisch einschätzen.
Subline: Lade deine Betriebskostenabrechnung hoch und sieh, welche Verhaltensänderungen deine Kosten wirklich senken können.
Info line (small): Viele Kosten sind nicht vollständig verbrauchsabhängig. Wir zeigen dir den Unterschied.  ￼

Upload card

Title: Betriebskostenabrechnung hochladen
	•	Drag and drop area + “Datei auswählen”
	•	Secondary: “Foto aufnehmen” (mobile)

Helper text: PDF oder Foto (JPG/PNG). Wir extrahieren nur relevante Zahlen.

Error states
	•	Unsupported format
	•	Too large file
	•	Extraction failed: show “Trotzdem fortfahren und Werte manuell eingeben”

Demo card

Title: Ohne Datei testen
Button: Demo-Abrechnung laden
Helper text: Beispielwerte, um den Ablauf zu sehen (ideal für Präsentationen).

Privacy note (short)

Text: Deine Datei wird nur zur Auswertung verarbeitet. Du kannst alle Daten jederzeit löschen.

Primary CTA: Upload triggers processing then route to Page 2.

⸻

C) Page 2: Bill overview (beautiful UI)

Purpose

Make the bill understandable and make fixed vs variable visible.

Layout (desktop)
	•	Row 1: KPI tiles (Total annual, Monthly equivalent, Period)
	•	Row 2: Two columns
	•	Left: “Kostenübersicht” category cards
	•	Right: “Anreiz-Logik” split visual + explanation
	•	Bottom: “Werte prüfen und korrigieren” section (collapsible)
	•	Sticky CTA: “Sparpotenzial berechnen”

KPI tiles
	1.	Jahresgesamt
	2.	Pro Monat
	3.	Abrechnungszeitraum

Cost overview section

Heading: Deine Kosten auf einen Blick
Cost cards minimum set:
	•	Heizung (und ggf. Warmwasser, je nach Bill)
	•	Warmwasser (falls getrennt)
	•	Kaltwasser
	•	Sonstige Betriebskosten (Rollup)

Each card shows:
	•	€ annual total
	•	Tag:
	•	Beeinflussbar (Kaltwasser, Warmwasser sofern verbrauchsnah)
	•	Teilweise beeinflussbar (Heizung bei fix/variabel Split)
	•	Fix / kaum beeinflussbar (others)

Tooltip text examples:
	•	Teilweise beeinflussbar: “Ein Teil wird nach Verbrauch verteilt, ein Teil nach Fläche. Sparen wirkt nur auf den Verbrauchsanteil.”  ￼

Incentive section

Heading: Warum Sparen nicht immer proportional wirkt
Show stacked bar:
	•	“Variabel” vs “Fix” with € and %
If split not known:
	•	show a message: “In deiner Abrechnung ist die Aufteilung nicht eindeutig. Du kannst sie unten ergänzen oder eine Standardannahme verwenden.”

Explanation card (short, plain language):
	•	“Wenn z.B. 40% als Grundkosten nach Fläche verteilt werden, sinkt dieser Teil nicht durch Verhalten. Du beeinflusst vor allem den variablen Anteil.”  ￼

“Check and edit” section

Collapsible, labelled for trust:
Heading: Werte prüfen und korrigieren
Subline: Falls etwas falsch erkannt wurde, kannst du es hier ändern.

Fields (minimum)
	•	Zeitraum (optional)
	•	Gesamtbetrag
	•	Heizung: total, variabel €, fix € (or variable share %)
	•	Warmwasser total (optional)
	•	Kaltwasser total, optional m³

Each field shows:
	•	detected value (editable)
	•	small hint: “Erkannt” or “Manuell”
	•	optional “Textausschnitt anzeigen” for debugging (you can hide this in final)

CTA at bottom:
Button: Sparpotenzial berechnen

⸻

D) Page 3: Behaviour calculator

Purpose

Let users explore savings from specific behaviours, and clearly attribute what is fixed vs variable.

Layout
	•	Top: Baseline recap (from Page 2)
	•	Middle: Calculator modules (accordion or tabs)
	•	Right/Bottom: Results panel (sticky on desktop, bottom sheet on mobile)

Baseline recap card

Title: Ausgangslage
	•	“Heizung (variabel): €X/Jahr”
	•	“Warmwasser: €Y/Jahr”
	•	“Kaltwasser: €Z/Jahr”
	•	“Fixer Anteil bleibt konstant: €A/Jahr”

Module 1: Warmwasser (shower)

Heading: Warmwasser: Duschen
Inputs:
	•	Duschdauer (Minuten): slider + number input
	•	Duschen pro Woche: stepper
	•	Durchfluss: Auswahl
	•	Standard
	•	Sparduschkopf
	•	Temperatur: presets
	•	Warm
	•	Mittel
	•	Eher kühl

Inline microcopy:
	•	“Wir schätzen daraus Wasser- und Energieverbrauch. Exakte Werte hängen von Anlage und Tarifen ab.”

Module 2: Kaltwasser

Keep it simple, linked to shower if you want:
	•	Zusätzliche Einsparung Kaltwasser (Liter/Tag) or “% weniger”
	•	Or: derive from shower only and show “Kaltwasser-Effekt aus Dusche” (cleaner for MVP)

Module 3: Heizung

Inputs:
	•	Zieltemperatur: 17° / 20° / 22°  ￼
	•	Lüften: “Stoßlüften” toggle  ￼
	•	Optional: “Heizprofil” toggle (simple on/off)

Microcopy:
	•	“Heizung ist oft nur teilweise verbrauchsabhängig. Wir rechnen nur den variablen Anteil.”  ￼

Results panel

Heading: Ergebnis
	•	Big number: “Geschätzte Ersparnis: €___ / Jahr”
	•	Smaller: “≈ €___ / Monat”
	•	Breakdown rows:
	•	Warmwasser delta
	•	Kaltwasser delta
	•	Heizung delta (variable-only)
	•	“Fix bleibt fix” line:
	•	“Unverändert (fix): €___ / Jahr”

Explanation card:
Title: Warum nicht mehr?
Text: “Ein Teil der Kosten wird unabhängig vom Verbrauch verteilt (z.B. nach Fläche). Diese Kosten ändern sich nicht durch Verhalten.”  ￼

Controls:
	•	Button: Zurücksetzen
	•	Link: Annahmen anzeigen (opens assumptions drawer)

Assumptions drawer content:
	•	Defaults used
	•	What was taken from the bill vs assumed
	•	Optional uncertainty range (later)