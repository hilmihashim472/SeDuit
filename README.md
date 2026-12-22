<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/seduit-logo-light.svg">
  <img src="logo/seduit-logo.svg" alt="SeDuit" width="320">
</picture>

# SeDuit

A money diary for your phone. Write down money in and money out, where it came from or went, what it was for, and whether it was cash, online, debit card or credit card. Pundi, a little coin purse, keeps you company.

- **Home**: money left, this month in and out, your monthly limit, latest records
- **Commitments**: rent, loans, bills. Set up once, listed every month with a due day, ticked off when paid (which adds the record for you)
- **Records**: every record by month, with search and filters
- **Report**: six months side by side, then what it was for, kind of money, and who
- **Me**: monthly limit, currency, backup, spreadsheet export

Every picture is hand-written SVG in `js/art.js`. There are no emoji and no icon library.

## Run it

There is no build step and nothing to install.

```
npm start     # http://localhost:8080
npm test      # checks the money, date, search and backup logic
```

## Put it online with GitHub Pages

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, pick the branch and `/ (root)`, then save. Open the address it gives you on your phone and add it to your Home Screen. It then opens full screen and works with no signal.

## Where records are kept

On a normal website, in that browser on that device only. Nothing is sent anywhere. Clearing the browser's data erases them, so save a backup from **Me** now and then. When SeDuit is opened as a Claude artifact, records go to the viewer's private storage there instead.

## Files

| File | What it does |
| --- | --- |
| `js/logic.js` | Amounts, dates, totals, search, backup checks. No screen code |
| `js/store.js` | Saving and loading |
| `js/art.js` | Pundi, category pictures, icons |
| `logo/` | The logo: side by side, light text for dark backgrounds, stacked, and the purse alone. SVG and PNG |
| `js/logo.js` | The same logo for the app header |
| `js/app.js` | Screens and the add sheet |
| `css/style.css` | Colours (light and dark), layout, Pundi's movements |
| `sw.js` | Offline copy of the app files |

Fonts are Mochiy Pop One and M PLUS Rounded 1c, both under the SIL Open Font License (see `fonts/`).
