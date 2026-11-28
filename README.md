# Betriebskosten tool

A prototype that helps tenants in Germany understand their Betriebskostenabrechnung, the yearly utility cost statement. It shows where the money goes, which costs a tenant can influence, and how much a change in behaviour, such as shorter showers, would save.

The calculations port a spreadsheet model to pure TypeScript functions with unit tests. The demo uses an anonymised bill. Uploading a real bill is a stub that returns the demo data.

Built with Next.js, TypeScript and Tailwind.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000/betriebskosten. Run the tests with `npm test`.
