# BUILD PLAN

0) Repo bootstrap (1 commit)

Stack
	•	Next.js (App Router) + TypeScript
	•	Tailwind
	•	shadcn/ui components
	•	zod for schema validation
	•	recharts for charts (or a minimal chart library)

Deliverable
	•	Deployed hello-world with the three routes:
	•	/ (Upload)
	•	/bill
	•	/calculator

Cursor prompt
“Create a Next.js app router project with Tailwind and shadcn/ui. Add routes /, /bill, /calculator with placeholder layouts and a shared header.”

⸻

1) Data schema and demo data (1 commit)

Goal: Everything renders with demo data before extraction exists.

Deliverables
	•	src/lib/schema.ts with zod schemas for the bill model
	•	src/lib/demoBill.ts with realistic demo object reflecting mixed fixed/variable heating  ￼
	•	Global state store (simple):
	•	URL query + localStorage, or
	•	lightweight store like Zustand

Cursor prompt
“Define the bill schema using zod (meta, costs, assumptions). Add demoBill data and a store that persists to localStorage. Include a ‘Load demo’ action.”

⸻

2) Page 2 UI (Bill overview) with manual editing (2 commits)

2a) Read-only Bill UI
	•	KPI tiles
	•	Category cards
	•	Fixed vs variable bar chart
	•	CTA to calculator

2b) Edit section
	•	Collapsible “Werte prüfen und korrigieren”
	•	Form fields bound to store
	•	Validation and currency formatting

Cursor prompts
	•	“Build the Bill overview page UI using shadcn cards. Use the demo bill data from store.”
	•	“Add an editable ‘Werte prüfen und korrigieren’ section using react-hook-form + zod. Persist changes to store.”

⸻

3) Calculator engine (math) and Page 3 UI (2 to 3 commits)

3a) Calculator functions (pure, testable)

Create pure functions in src/lib/calc/*:
	•	calcWarmWaterSavings(inputs, bill)
	•	calcColdWaterSavings(inputs, bill)
	•	calcHeatingSavings(inputs, bill) applying variable-only rule  ￼
	•	calcTotalSavings(...)

Add unit tests for these functions (Vitest or Jest).

3b) Calculator UI
	•	Inputs modules
	•	Results sticky panel
	•	Assumptions drawer

Cursor prompts
	•	“Implement pure calculation functions for warm water, cold water, heating. Heating must apply savings only to variable share. Add tests.”
	•	“Build the calculator UI with accordion modules and a sticky results panel. Bind inputs to state and compute results live.”

⸻

4) Upload UX (Page 1) and ingestion pipeline stub (2 commits)

4a) Upload UI
	•	drag-drop
	•	camera capture on mobile
	•	file size checks
	•	“Demo-Abrechnung laden” button

4b) Ingestion stub
	•	Create an API route /api/ingest
	•	For now: return demo extraction (or parse nothing, just succeed)
	•	Route user to /bill

Cursor prompts
	•	“Build the upload page UI with file picker and camera capture fallback. Add validation and friendly errors.”
	•	“Add API route /api/ingest that accepts a file upload and returns a BillSchema object (for now return demo). Wire upload to call API and navigate to /bill.”

⸻

5) Real extraction (incremental, keep it robust)

Do this only after everything else is solid.

5a) PDF text extraction (when PDF has selectable text)
	•	Extract raw text server-side
	•	Heuristic mapping into schema:
	•	detect € totals, heating, water
	•	detect split keywords: “Grundkosten”, “Verbrauchskosten”, “nach Fläche”, “nach Verbrauch”

5b) OCR path (scans/photos)
	•	Plug in an OCR service or library
	•	Same mapping stage as above
	•	Always fall back to manual correction in Page 2

Cursor prompt
“Implement extraction as a pipeline: file -> rawText -> mapToSchema(rawText) -> response. Ensure partial extraction works, set missing fields as null, and the UI remains stable.”

⸻

6) Deployment checklist (do this early, then repeat)
	•	Environment variables set for any OCR/LLM provider (server-side only)
	•	File size limits enforced
	•	Disable logging of raw bill contents by default
	•	Add a “Daten löschen” action that clears localStorage

⸻

Suggested repo structure
	•	src/app/page.tsx (Upload)
	•	src/app/bill/page.tsx
	•	src/app/calculator/page.tsx
	•	src/app/api/ingest/route.ts
	•	src/components/* (KPI tiles, cost cards, split bar, edit form, results panel)
	•	src/lib/schema.ts
	•	src/lib/store.ts
	•	src/lib/demoBill.ts
	•	src/lib/calc/*