# The Effortless Edit

A wardrobe and outfit planner that turns structured wardrobe data into an interactive lookbook and a printable PDF. This portfolio edition uses a fictional wardrobe and original garment illustrations. The demo opens in English, with Ukrainian available from the header menu.

[Open the live demo](https://katerynakanivets.github.io/stylebook-demo/)

![Lookbook homepage with illustrated garments and the outfit planner](docs/home.png)

![Outfit catalog with illustrated flat lays and filters](docs/outfits.png)

## Run locally

Requires Node.js 22 or later.

```sh
npm ci
npm run build
npm run preview
```

Open <http://127.0.0.1:4173>. Try filtering the wardrobe by category, opening an outfit to inspect its pieces, or selecting the weather for daily outfit suggestions. Outfit ratings and shopping statuses persist in the current browser.

To generate a PDF, run `npx playwright install chromium` and `npm run pdf`. The PDF is written to `output/the-effortless-edit-vol-01.pdf`.

## How it works

- `scripts/demo-data.mjs` provides the sample inputs in each language. `src/load.mjs` joins garments, outfits, and seasonal collections into a shared model.
- `src/outfit-picks.mjs` ranks outfit suggestions using weather, occasion, garment compatibility, and overlap between outfits.
- `src/views.mjs` renders separate web and print layouts. Plain JavaScript handles filters, search, detail dialogs, ratings, and shopping status. Playwright renders the print layout as a PDF.

The public edition builds entirely from its bundled examples. Build outputs are ignored by Git.

GitHub Actions runs `npm run build:pages` on pushes to `main` and deploys the static web and print layouts, browser scripts, styles, and demo illustrations to GitHub Pages.
