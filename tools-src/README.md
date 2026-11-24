# Acodax Tools

Free browser-based business tools for acodax.com: invoice, quotation, receipt, purchase order and payslip
generators, plus UAE VAT, gratuity and corporate tax calculators.
There is no backend or database. Drafts are saved in the visitor's browser (localStorage) and PDFs are made in the browser.

Stack: Vite, React 18, TypeScript and html2pdf.js (loaded only when someone clicks "Download PDF").

## Develop

```bash
npm ci
npm run dev        # http://localhost:5173/tools/
```

## Build & deploy

```bash
npm ci
npm run build      # writes the static site to ../tools/ (served at acodax.com/tools/…)
```

`../tools/` is generated output: never edit it by hand. Commit the source here and the built `../tools/` together.
Pages: `/tools/`, `/tools/invoice-generator/`, `/tools/quotation-generator/`, `/tools/receipt-generator/`,
`/tools/purchase-order-generator/`, `/tools/payslip-generator/`, `/tools/vat-calculator/`,
`/tools/gratuity-calculator/`, `/tools/corporate-tax-calculator/`. They are listed in the main `sitemap.xml`.

## Where things live

- `*/index.html`: one entry per page, with its own title, meta tags and schema (registered in `vite.config.ts`)
- `src/pages/`: landing page, plus each tool's intro, guide and FAQ text
- `src/generator/`: shared document engine used by invoice, quotation, receipt and purchase order
  - `model.ts`: per-document settings (`CONFIG`), VAT/discount maths, browser storage
  - `Editor.tsx` / `Paper.tsx`: the form and the document (preview and PDF)
  - `Workspace.tsx`: toolbar, live preview, autosave and PDF download, also used by the payslip
- `src/payslip/`: payslip model, editor and document
- `src/vat/`: VAT calculator
- `src/gratuity/`: UAE end-of-service gratuity calculator (maths in `gratuity.ts`, FAQ text in `faq.ts`)
- `src/corporate-tax/`: UAE Corporate Tax calculator (maths in `corporateTax.ts`, FAQ text in `faq.ts`)
- `src/lib/words.ts`: amounts in words (e.g. "UAE Dirhams Five Thousand Only")
- `src/styles.css`: all styles, using Acodax brand tokens with light and dark themes

## Adding another document tool

Most document tools are configuration: add a kind to `DocKind` and an entry to `CONFIG` in `src/generator/model.ts`,
then add a page in `src/pages/`, an `index.html` entry, the input in `vite.config.ts`, a link in `links` and a landing card.
Finally add the page to the main site's `sitemap.xml` and the Free tools menu.
