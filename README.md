# Betriebskosten tool

A prototype that helps tenants in Germany understand their Betriebskostenabrechnung, the yearly utility cost statement. It shows where the money goes, which costs a tenant can influence, and how much a change in behaviour, such as shorter showers, would save.

The demo has one path: a landing page, a simulated upload, the statement taken apart, and a calculator for a different shower routine. The upload step reads nothing from the device; every choice uses an anonymised 2024 statement, and the page says so. The site is in German and English.

The calculations port a spreadsheet model to pure TypeScript functions with unit tests. The calculator's monthly curve spreads the yearly figures with the UK SAP 10.2 hot water profile, so the months add up to the year.

Built with Next.js, TypeScript and Tailwind.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000/betriebskosten. Run the unit tests with `npm test`.

The end-to-end tests run against the static export at desktop and phone width, in your installed Google Chrome:

```bash
npm run build
npm run test:e2e
```

Set `PW_CHANNEL=chromium` to use Playwright's own browser instead, after `npx playwright install chromium`.
