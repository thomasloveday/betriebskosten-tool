import { expect, test } from "@playwright/test"

// Figures come from the anonymised 2024 statement and the default routines (8 min, 7×, warm
// today; 6 min, 5×, cool new). The unit tests check the maths; these check what people see.

test.describe("the one path through the demo", () => {
  test("landing page leads to the upload step", async ({ page }) => {
    await page.goto("./")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Einmal im Jahr kommt ein Brief, den kaum jemand lesen kann.")
    await expect(page.getByRole("navigation", { name: "Schritte" })).toHaveCount(0)
    const excerpt = page.getByRole("figure")
    await expect(excerpt).toContainText("1.453,83 €")
    await expect(excerpt).toContainText("+ 12 weitere Positionen")
    await page.getByRole("link", { name: "Hier starten" }).click()
    await expect(page).toHaveURL(/\/betriebskosten\/upload\/$/)
  })

  test("upload is simulated and ends on the statement", async ({ page }) => {
    await page.goto("upload/")
    await expect(page.getByRole("note")).toContainText("Es wird nichts hochgeladen")
    const steps = page.getByRole("navigation", { name: "Schritte" })
    await expect(steps.getByText("Abrechnung")).toHaveAttribute("aria-disabled", "true")
    await expect(steps.getByText("Rechner")).toHaveAttribute("aria-disabled", "true")

    await page.getByRole("button", { name: "Datei auswählen" }).click()
    await expect(page.getByRole("progressbar")).toBeVisible()
    await expect(page.getByText("Abrechnung erkannt")).toBeVisible({ timeout: 8000 })
    await expect(page.getByText("17", { exact: true })).toBeVisible()
    await expect(page.getByText("1.453,83 €")).toBeVisible()

    await page.getByRole("button", { name: "Neu starten" }).click()
    await expect(page.getByRole("button", { name: "Mit Beispiel-Abrechnung starten" })).toBeVisible()
    await page.getByRole("button", { name: "Mit Beispiel-Abrechnung starten" }).click()
    await page.getByRole("link", { name: "Zur Abrechnung" }).click({ timeout: 8000 })
    await expect(page).toHaveURL(/\/bill\/$/)
  })

  test("statement shows the split and the comparisons", async ({ page }) => {
    await page.goto("bill/")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Abrechnung 2024")
    const total = page.getByRole("region", { name: "Gesamtkosten" })
    await expect(total).toContainText("1.453,83 €")
    await expect(total).toContainText("im Jahr")

    await page.getByRole("button", { name: "Monat" }).click()
    await expect(total).toContainText("121,15 €")
    await expect(total).toContainText("im Monat")
    await expect(page.getByRole("button", { name: "Monat" })).toHaveAttribute("aria-pressed", "true")
    await page.getByRole("button", { name: "Jahr" }).click()

    await expect(page.getByRole("heading", { name: "295,48 € hängen von deinem Verbrauch ab" })).toBeVisible()
    await expect(page.getByText("3 von 13 Positionen liegen über dem deutschen Durchschnitt")).toBeVisible()
    await expect(page.getByRole("img", { name: /^Wartung Rauchwarnmelder: 0,14 €, Ø 0,24 €$/ })).toBeVisible()
    await expect(page.getByRole("link", { name: /Betriebskostenspiegel 2024/ })).toHaveAttribute("href", /mieterbund\.de/)

    await page.getByRole("link", { name: "Was spart kürzeres Duschen?" }).click()
    await expect(page).toHaveURL(/\/calculator\/$/)
  })
})

test.describe("calculator", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("calculator/")
  })

  const result = (page: import("@playwright/test").Page) => page.getByRole("region", { name: "Ergebnis" })

  test("starts with the spreadsheet's default saving", async ({ page }) => {
    await expect(result(page)).toContainText("64,27 €")
    await expect(page.getByRole("group", { name: "Häufigkeit: − 24,55 €" })).toBeVisible()
    await expect(page.getByRole("group", { name: "Duschkopf: 0" })).toBeVisible()
    await expect(page.getByText("144,55 € der Wasserkosten werden nach Wohnfläche verteilt")).toBeVisible()
  })

  test("updates live with a badge for the last change", async ({ page }) => {
    await page.getByRole("button", { name: "Neu: Eine Dusche mehr" }).click()
    await expect(result(page)).toContainText("54,21 €")
    await expect(result(page)).toContainText("− 10,06 €")
    // Screen readers hear the final figure, not the counting one.
    await expect(page.getByText("Du sparst 54,21 € im Jahr")).toHaveCount(1)
    // The badge fades after a moment; the result stays.
    await expect(result(page).getByText("− 10,06 €")).toHaveCount(0, { timeout: 4000 })
    await expect(result(page)).toContainText("54,21 €")
  })

  test("presets change only the new routine, and reset restores both", async ({ page }) => {
    const todayValues = async () => [
      await page.getByRole("group", { name: "Heute: Duschen pro Woche" }).innerText(),
      await page.getByRole("group", { name: "Heute: Dauer" }).innerText(),
      await page.getByRole("combobox", { name: "Heute: Temperatur" }).inputValue(),
      await page.getByRole("combobox", { name: "Heute: Duschkopf" }).inputValue(),
    ]
    const before = await todayValues()
    for (const preset of ["2 Min kürzer", "Kühler", "2× seltener", "Spar-Duschkopf", "Alles zusammen"]) {
      await page.getByRole("button", { name: preset }).click()
      expect(await todayValues()).toEqual(before)
    }
    await page.getByRole("button", { name: "Kühler" }).click()
    await expect(page.getByRole("combobox", { name: "Neu: Temperatur" })).toHaveValue("normal")
    await expect(page.getByRole("combobox", { name: "Heute: Temperatur" })).toHaveValue("warm")
    await expect(page.getByRole("group", { name: "Dauer: 0" })).toBeVisible()

    await page.getByRole("button", { name: "Zurücksetzen" }).click()
    await expect(result(page)).toContainText("64,27 €")
    await expect(page.getByRole("combobox", { name: "Neu: Temperatur" })).toHaveValue("cool")
  })

  test("a new routine that uses more water shows extra cost, and the badge follows the cost", async ({ page }) => {
    await page.getByRole("combobox", { name: "Neu: Duschkopf" }).selectOption("standard")
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Neu: Eine Minute mehr" }).click()
    await expect(result(page)).toContainText("Mehrkosten")
    await expect(page.getByText("Du zahlst mehr").first()).toBeVisible()
    // Wait for the badge from the last click to fade, then make it one minute longer still.
    await expect(result(page).locator("span.rounded-full.text-white")).toHaveCount(0, { timeout: 4000 })
    await page.getByRole("button", { name: "Neu: Eine Minute mehr" }).click()
    const badge = result(page).locator("span.rounded-full.text-white")
    await expect(badge).toHaveText(/^\+ /)
    await expect(badge).toHaveClass(/bg-bk-cost/)
  })

  test("no showers today shows a hint instead of numbers", async ({ page }) => {
    const less = page.getByRole("button", { name: "Heute: Eine Dusche weniger" })
    for (let i = 0; i < 7; i++) await less.click()
    await expect(result(page)).toHaveText("Trag für heute mindestens eine Dusche pro Woche ein.")
    await expect(page.getByRole("heading", { name: "Was bringt welche Änderung?" })).toHaveCount(0)
    await page.getByRole("button", { name: "Heute: Eine Dusche mehr" }).click()
    await expect(page.getByRole("heading", { name: "Was bringt welche Änderung?" })).toBeVisible()
  })

  test("year chart and assumptions", async ({ page }, info) => {
    await expect(page.getByText("Bis Jahresende: 64,27 € gespart, wahrscheinlich zwischen 52,93 € und 71,83 €.")).toBeVisible()
    const chart = page.getByRole("group", { name: /^Wasserkosten übers Jahr:/ })
    await chart.scrollIntoViewIfNeeded()
    const box = (await chart.boundingBox())!
    // June is the sixth of twelve columns; aim at its middle, below the sticky result.
    const at = { x: box.width * (5.5 / 12), y: box.height * 0.8 }
    if (info.project.name === "phone") await chart.tap({ position: at })
    else await chart.hover({ position: at })
    await expect(page.getByRole("status")).toContainText("Ende Juni")
    await expect(page.getByRole("status")).toContainText("gespart")

    // Keyboard: focus keeps the month in view; End, arrow keys and Home step through the months.
    await chart.focus()
    await expect(page.getByRole("status")).toContainText("Ende Juni")
    await page.keyboard.press("End")
    await expect(page.getByRole("status")).toContainText("Ende Dezember")
    for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowLeft")
    await expect(page.getByRole("status")).toContainText("Ende Juni")
    await page.keyboard.press("Home")
    await expect(page.getByRole("status")).toContainText("Ende Januar")

    await page.getByRole("button", { name: "Annahmen anzeigen" }).click()
    const panel = page.getByRole("region", { name: "Annahmen" })
    await expect(panel).toContainText("11,4 °C")
    await expect(panel.getByRole("link", { name: "SAP" })).toHaveAttribute("href", /SAP/)
    await page.getByRole("button", { name: "Annahmen ausblenden" }).click()
    await expect(panel).toHaveCount(0)
  })
})

test("English carries across pages and survives a reload", async ({ page }) => {
  await page.goto("bill/")
  await page.getByRole("button", { name: "EN" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Statement 2024")
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(page.getByRole("region", { name: "Total costs" })).toContainText("€1,453.83")

  await page.getByRole("link", { name: "What do shorter showers save?" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What does a different shower routine save?")
  await expect(page.getByRole("region", { name: "Result" })).toContainText("€64.27")

  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What does a different shower routine save?")
  await page.getByRole("button", { name: "DE" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Was spart eine andere Duschroutine?")
})
