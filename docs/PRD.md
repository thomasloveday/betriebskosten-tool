# PRD: Suffizienz und Betriebskosten Web Tool

1) Product summary

Working title: Suffizienz und Betriebskosten
Subtitle (option): Wie stark lohnt sich Sparen wirklich in deiner Betriebskostenabrechnung?  ￼

One-liner:
A tenant-facing web tool that converts a Betriebskostenabrechnung into a clear, friendly breakdown, then shows how specific behaviours (heating, warm water, cold water) can change the behaviour-sensitive parts of costs, and why savings can be limited when allocation keys include fixed components.  ￼

Core insight to communicate:
Betriebskosten are often not 100% consumption-based. Heating costs commonly include a split between variable (consumption) and fixed (allocated by area), which distorts incentives and limits how much savings show up on the bill.  ￼

⸻

2) Goals and non-goals

Goals
	1.	Comprehension: Make a bill understandable within 60 seconds (what you paid, for what, and how it is allocated).
	2.	Quantification: Show the Euro impact of behaviour changes on behaviour-linked costs: heating, warm water, cold water.  ￼
	3.	Incentive visibility: Make fixed vs variable shares explicit and personalised to the uploaded bill.  ￼
	4.	Prototype readiness: Deployable MVP suitable for research demonstration and real user testing.

Non-goals
	•	Not a legal or compliance checker for the bill.
	•	Not a building physics simulation.
	•	No accounts, no long-term tracking, no dashboards.

(You asked to remove the explicit “no Hook to System” bullet, so I have.)

⸻

3) Target users and use cases

Primary user: Tenant (Mieter:in) who wants to understand their bill and what they can realistically influence.
Secondary user: Research/demo audience using a demo bill and preset scenarios.

⸻

4) IA and user flow (3 pages)

Page 1: Start + Upload
	•	Upload PDF or photo (mobile camera capture).
	•	“Try demo bill” as an alternative.

Page 2: Bill overview (beautiful UI)
	•	Clear breakdown of costs with labels:
	•	Behaviour-sensitive
	•	Mixed (fixed + variable)
	•	Fixed
	•	“Check and edit” section to correct extracted numbers.

Page 3: Behaviour calculator
	•	Inputs for shower behaviour, water use, heating behaviour proxies.
	•	Outputs:
	•	Annual savings, monthly equivalent
	•	Explanation of why savings may be limited (fixed vs variable).  ￼

⸻

5) MVP scope (what ships)

Must-have
	•	Full 3-page flow (Upload → Bill UI → Calculator)
	•	Demo mode
	•	Manual correction on Page 2
	•	Heating + warm water + cold water modelling
	•	Fixed vs variable communication and visualisation

⸻

6) Data model (internal schema)

Minimum schema that supports partial extraction and manual correction:
	•	bill.meta
	•	periodStart, periodEnd
	•	livingAreaM2 (optional)
	•	bill.costs
	•	totalAnnualEur
	•	heating
	•	annualEurTotal
	•	annualEurVariable (optional)
	•	annualEurFixed (optional)
	•	variableShare (optional derived)
	•	warmWater
	•	annualEurTotal (optional)
	•	coldWater
	•	annualEurTotal (optional)
	•	volumeM3 (optional)
	•	otherOperatingCostsAnnualEur (optional, rolled-up)
	•	assumptions
	•	default values where bill data is missing (always shown to user)
	•	confidence
	•	optional per-field confidence and “source snippet” (mainly for your debugging and user trust)

⸻

7) Calculation principles (transparent and defensible)

Rule 1: Only variable components can change with behaviour. Fixed allocations do not change.  ￼
Rule 2: If the bill does not provide enough detail, use explicit assumptions and show them.

Warm water modelling (shower-focused)
	•	Shower duration × frequency × flow rate → volume
	•	Temperature delta → energy for heating (simple estimate)
	•	Convert into € using the baseline warm water/heating costs where possible, otherwise assumptions

Cold water
	•	Volume × €/m³ if volume or unit costs are present, otherwise assumptions

Heating
	•	Behaviour proxies (target temperatures, ventilation habits) → % consumption change
	•	Apply only to variable share of heating costs