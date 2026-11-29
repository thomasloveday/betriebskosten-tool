import { expect, test } from "@playwright/test"

const PAGES = ["./", "upload/", "bill/", "calculator/"]

for (const path of PAGES) {
  test(`${path} has no horizontal scroll and no console errors`, async ({ page }) => {
    const errors: string[] = []
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}

test("the three steps sit in one row", async ({ page }) => {
  await page.goto("calculator/")
  const items = page.getByRole("navigation", { name: "Schritte" }).locator("a, span[aria-disabled]")
  await expect(items).toHaveCount(3)
  const tops = await items.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
  expect(new Set(tops).size).toBe(1)
  for (const el of await items.all()) {
    expect(await el.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true)
  }
})

test("routine editor uses the sentence on desktop and the grid on phones", async ({ page }, info) => {
  await page.goto("calculator/")
  await expect(page.getByRole("region", { name: "Deine Duschroutine" })).toBeVisible()
  const sentence = page.getByText("Ich dusche", { exact: true })
  const field = page.getByText("Wie oft pro Woche", { exact: true })
  if (info.project.name === "phone") {
    await expect(sentence.first()).toBeHidden()
    await expect(field).toBeVisible()
  } else {
    await expect(sentence.first()).toBeVisible()
    await expect(field).toBeHidden()
  }
  // Exactly one visible control per routine and question, whatever the layout.
  await expect(page.getByRole("button", { name: "Neu: Eine Dusche mehr" })).toHaveCount(1)
})

test("phones get a compact sticky result", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone layout only")
  await page.goto("calculator/")
  const result = page.getByRole("region", { name: "Ergebnis" })
  const box = (await result.boundingBox())!
  expect(box.height).toBeLessThan(160)
  await page.mouse.wheel(0, 1500)
  await expect.poll(async () => (await result.boundingBox())!.y).toBeLessThan(5)
})

test("open tooltip and assumptions stay inside the screen", async ({ page }) => {
  await page.goto("calculator/")
  const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  // Make the figures large: standard head and long showers, so the tooltip text is at its widest.
  await page.getByRole("combobox", { name: "Neu: Duschkopf" }).selectOption("standard")
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: "Neu: Eine Minute mehr" }).click()
  const chart = page.getByRole("group", { name: /^Wasserkosten übers Jahr:/ })
  await chart.scrollIntoViewIfNeeded()
  const box = (await chart.boundingBox())!
  for (const month of [0, 6, 7, 11]) {
    const at = { x: box.width * ((month + 0.5) / 12), y: box.height * 0.8 }
    await chart.click({ position: at })
    const tip = page.getByRole("status")
    await expect(tip).toBeVisible()
    const t = (await tip.boundingBox())!
    expect(t.x).toBeGreaterThanOrEqual(0)
    expect(t.x + t.width).toBeLessThanOrEqual(page.viewportSize()!.width)
    await noOverflow()
  }
  await page.getByRole("button", { name: "Annahmen anzeigen" }).click()
  await expect(page.getByRole("region", { name: "Annahmen" })).toBeVisible()
  await noOverflow()
})
