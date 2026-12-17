# Traxo website

Static HTML/CSS/JS site built from the Figma "Web" section (Home, Freight, Safety, Company, Contact + open-menu state).

## Run it
Open `index.html` in a browser, or serve the folder: `python3 -m http.server`.

## Structure
- `index.html`, `freight.html`, `safety.html`, `company.html`, `contact.html`
- `css/styles.css` — all styles; 1440px design, scales proportionally down to 900px, stacked layout below
- `js/main.js` — menu dropdown, Fleet/Shippers tabs, contact form validation
- `assets/images/` — 68 images rendered from the Figma layers (photos as WebP, logos/icons/lines as PNG),
  already cropped and with the design's overlays applied, at 1x design size
