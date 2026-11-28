# Betriebskosten Verhaltensmodell (Excel) – v2.4

This folder documents the Excel workbook that defines the source-of-truth maths for the behaviour-to-cost calculator. The website should replicate the spreadsheet logic in TypeScript (not execute Excel formulas at runtime).

The workbook is included as `Betriebskosten_Verhaltensmodell_WBS70_v2.3_anonymised.xlsx`. It is the model version that the committed demo fixture (`src/lib/demo/billFromExcel.demo.json`) was exported from: `npm run export:demo` reproduces that file byte for byte.

The anonymised copy has the formulas and cached values of v2.3, but without the raw data tab ("Tabelle1"), the comment threads, the author list, the web add-in entry, the local file path and the name of the author. The example data is a real bill, with the landlord, address and tenant removed. Later model versions (v2.4, v2.5) have a different Scenario A layout and are not covered by the export script.

This file describes the structure of the workbook.

## What each tab is for

### `ANLEITUNG`
High-level notes on how to use the model.

### `Bill Inputs`
Manual inputs copied from a Betriebskostenabrechnung (example dataset: Abrechnungsjahr 2024, WBS70).  
This tab is the “inputs contract” for the calculator logic.

Key sections:
- **A) Allgemeine Angaben**
  - Abrechnungsjahr
  - Gesamtwohnfläche Gebäude
  - Wohnfläche Wohnung
- **B) Heizkosten**
  - Heizkosten Gesamtgebäude
  - Grundkosten-Anteil, Verbrauchskosten-Anteil
  - Grundkosten Gebäude, Verbrauchskosten Gebäude (derived)
  - Heizeinheiten Gebäude gesamt, Heizeinheiten Wohnung
- **C) Warmwasserkosten**
  - Warmwasserkosten Gesamtgebäude
  - Grundkosten-Anteil WW, Verbrauchskosten-Anteil WW
  - Warmwasser Gebäude gesamt (m³), Warmwasser Wohnung (m³)
- **D) Kaltwasserkosten**
  - Abwasser Kalt (Gebäude), Kaltwasser Betrag (Gebäude)
  - Gerätemiete Kaltwasser (Gebäude), Verbrauchserfassung KW (Gebäude) (both flächenbasiert)
  - Kaltwasser Gebäude gesamt (m³), Kaltwasser Wohnung (m³)
  - Gesamtwasser Wohnung (m³) = KW + WW
- **E) Sonstige Betriebskosten**
  - Flächenbasiert, not behaviour-dependent (currently not part of Scenario A savings)

Implementation note:
- The web app should *not* depend on these Excel cells directly. Instead, it should use the extracted bill data (your JSON bill model) plus scenario inputs. This sheet is the reference for what needs to be extracted later and what the units/meaning are.

### `Baseline Calculation`
A check that reproduces the allocation logic from the bill inputs (baseline).  
Use this tab as a verification reference.

Key concepts:
- Heating and Warmwasser are split into Grundkosten (area-based) + Verbrauchskosten (consumption-based).
- Kaltwasser has both:
  - m³-based components (Abwasser + Frischwasser)
  - area-based components (Gerätemiete + Verbrauchserfassung)

### `Scenario A - Shower`
The behaviour model for showering, using a proportional approach.

#### User-adjustable inputs (baseline)
- Sparduschkopf aktuell? (Yes/No)  
  Flow rate baseline is derived: 6 L/min if Yes, 12 L/min if No.
- Duschdauer baseline (minutes)
- Duschtemperatur baseline (Kühl 32°C, Normal 36°C, Warm 40°C)
- Duschen pro Woche (count, for all household members)
- Kaltwasser-Zulauftemperatur (°C)
- Warmwasser-Speichertemperatur (°C)

#### User-adjustable inputs (scenario)
- Sparduschkopf Szenario? (Yes/No) -> flow rate derived
- Duschdauer Szenario (minutes)
- Duschtemperatur Szenario (Kühl/Normal/Warm -> numeric °C derived)
- Duschen pro Woche (scenario count)

#### Fixed assumption used in Scenario A
- Duschanteil am Warmwasser = 0.85  
  Meaning: 85% of the Wohnung warmwater consumption is assumed to be shower-related.

#### Calculation outline (what to port to TypeScript)
1) Convert shower temperature label to numeric temperature.
2) Compute Warmwasseranteil (mixing ratio):
   - WW_share = (T_shower - T_cold) / (T_hot - T_cold)
3) Compute weekly mixed water (litres):
   - mixed = flow_Lmin * duration_min * showers_per_week
4) Split weekly mixed water into WW and KW using WW_share.
5) Compute the warm water reduction factor:
   - ww_factor = warmwater_week_scenario / warmwater_week_baseline
6) Recompute Wohnung annual warmwater:
   - ww_new = ww_bill * shower_share * ww_factor + ww_bill * (1 - shower_share)
   - ww_saving = ww_bill - ww_new
7) Recompute Wohnung annual coldwater:
   - derive baseline shower coldwater from warmwater and baseline mixing ratio
   - compute scenario shower coldwater from scenario mixing ratio and the new warmwater shower portion
   - keep “other coldwater” unchanged
   - kw_new = shower_kw_new + other_kw
   - kw_saving = kw_bill - kw_new
8) Recompute building totals proportionally (so unit savings affect building totals):
   - building WW m³ decreases by unit WW saving
   - building total water m³ decreases by unit total water saving
   - costs that are consumption-based scale proportionally with the new building consumption
   - costs that are flächenbasiert stay constant
9) Recompute Wohnung costs under the new building totals:
   - Warmwasser Grundkosten: building_WW_GK_new * (unit_area / building_area)
   - Warmwasser Verbrauchskosten: building_WW_VK_new * (unit_WW_new / building_WW_m3_new)
   - Kaltwasser m³-based: building_KW_variable_new * (unit_totalwater_new / building_totalwater_new)
   - Kaltwasser flächenbasiert: unchanged
10) Outputs:
   - Warmwasser savings (€): baseline_WW_cost - scenario_WW_cost
   - Kaltwasser savings (€): baseline_KW_cost - scenario_KW_cost
   - Total savings (€ per year): sum of both
   - (Optional for UI) monthly savings = annual / 12

#### Where the outputs are in the sheet
The final “Position / Baseline / Szenario / Ersparnis” table starts at row 68.
- Warmwasser total savings row: `WARMWASSER GESAMT`
- Kaltwasser total savings row: `KALTWASSER GESAMT`
- Total annual savings: `GESAMTERSPARNIS SZENARIO A`

### Other scenario tabs
- `Scenario B - Temperature`, `Scenario C - Taps`, `Scenario D - Mülltrennung`
Not in scope right now, but the same porting approach applies later.

### `Dashboard`, `Sources & Assumptions`
Supporting information, not required for the calculator implementation, but helpful for references and future extensions.

## Dev principles for porting
- Treat Excel as the maths spec.
- Implement the maths in TypeScript as pure functions.
- Add unit tests that match the spreadsheet outputs for at least 2 cases.
- Do not execute Excel formulas at runtime in the deployed app.