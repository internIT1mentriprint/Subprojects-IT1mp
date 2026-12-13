# Sticker Price Calculator

A customer-facing web page for Menteri Printing that gives an instant price estimate for custom stickers and sends the order to the shop on WhatsApp.

It is a static site (HTML, CSS and plain JavaScript). It has no backend and no database (the only build step is the compiled Tailwind stylesheet, see below), so it can run on its own or be embedded in the main system.

## Features

- Step-by-step menu: sticker type, shape, size, quantity, laminate, cutting, turnaround, logistics (self-pickup or postage), then upload or hire a designer, and order (10 steps). (Support for several variations in one quote is built in, but the "Add sticker variation" button is hidden for now.)
- Round stickers are sized by diameter; other shapes use width × height. Silver and Gold stickers cannot be laminated
- Logistics: self-pickup (default, free) or postage. The postage fee is not priced yet, so it shows as "to be confirmed" and the customer sends the delivery address in the WhatsApp chat
- Live preview of each sticker, with material and laminate effects
- Price from the shop's size × quantity price list (HARGA BARU STICKER). Sizes and quantities between the listed ones are priced in between (for example 5.5 × 5.5 cm falls between the 5 × 5 and 6 × 6 cm prices). The customer sees only the total plus material, size, quantity and completion time
- Customers can upload their own design (JPG, PNG or PDF, max 10 MB), or hire a designer and describe the design they want
- **Order via WhatsApp**: opens a chat with the shop that already contains a short quote (material, size exactly as the customer entered it, quantity, finishing, cutting, completion, design, logistics and total). The previews, sheet layouts and uploaded files are packed as lossless PDF documents, so WhatsApp does not compress them
- On phones, a bar at the bottom keeps the total and the Order button on screen
- English / Bahasa Melayu switch and a light / dark theme switch, both remembered in the browser

## Folder layout

```
sticker-price-calculator/
├── index.html             page structure
├── css/style.css          theme colours, component styles, font setup
├── css/tailwind.css       compiled Tailwind utilities (generated, do not edit)
├── css/tailwind.src.css   Tailwind input file
├── tailwind.config.js     Tailwind settings, with the rebuild command
├── js/i18n.js             all customer-facing text, English and Malay
├── js/script.js           pricing, previews, order message and PDF packing
├── fonts/                 Montserrat (woff2) and its licence, OFL.txt
└── img/                   Menteri Printing logos
```

## Running it locally

Serve the folder with any static web server, then open the address it prints. With Python, run this inside this folder:

```
py -m http.server 8765
```

Then open http://localhost:8765. Opening `index.html` directly from disk also mostly works, but a local server is closer to how it runs in production.

The page is fully self-contained: the stylesheet and the Montserrat font are served from this folder, so it loads nothing from other websites. The only outside link is WhatsApp, when the customer places an order.

## Changing the styling

`css/tailwind.css` is generated. After adding or changing Tailwind classes in `index.html` or `js/*.js`, rebuild it from this folder (needs Node.js):

```
npx tailwindcss@3.4.17 -c tailwind.config.js -i css/tailwind.src.css -o css/tailwind.css --minify
```

After any change, raise the `?v=` number on the CSS and JS links in `index.html` so returning visitors load the new files.

## Testing on a phone

On the same Wi-Fi, open `http://<this-PC's-IP>:8765` on the phone. The **Share files** and **Copy message** buttons only work on `https://` pages or on `localhost`. To test them, either:

- forward the port over USB (Android): open `edge://inspect` or `chrome://inspect` on the PC, then **Port forwarding**, and map `8765` to `localhost:8765`; or
- serve the page over `https`.

## Configuration

| What | Where |
|---|---|
| WhatsApp number orders go to | `WA` in `js/script.js` (international format, digits only) |
| Selling price by size and quantity (HARGA BARU STICKER), and which list each material uses | `PRICES`, `QTYS`, `PTAB` in `js/script.js` |
| Per-sheet prices, used for Silver / Gold and for the laminate add-on | `SHEET`, `TIERS`, `GROUP` in `js/script.js` |
| Materials that cannot be laminated | `NOLAM` in `js/script.js` |
| Die-cut price per sheet, designer fee, minimum quantity, minimum size | `DIEP`, `DESP`, `MINQ`, `MINMM` in `js/script.js` |
| Rush surcharges | `TIMES` in `js/script.js` |
| Sheet size and margin | `PAPER` and `M` in `js/script.js` |
| Any wording, in either language | `js/i18n.js` |

## Integrating into a larger system

- All paths are relative, so the folder can be served from any sub-path (for example `/tools/sticker-calculator/`).
- The page keeps no data on a server. A quote leaves the page only when the customer sends it on WhatsApp.
- It saves only two small browser settings: `lang` and `theme` in `localStorage`.
- If the main system gets its own order backend later, the natural hook is `orderText()` and `orderFiles()` in `js/script.js`. They already produce the full quote text and the list of files to send.
