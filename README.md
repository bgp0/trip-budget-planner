# 🧭 WanderBudget — Trip Budget Planner

A dependency-free web app for estimating a trip budget before you book: pick a destination preset, adjust the daily and one-off costs, and watch the total, per-person figures and category breakdown update live.

![WanderBudget screenshot](screenshot.png)

## Features

- **Destination presets** — Cairo 🇪🇬, Istanbul 🇹🇷, Bali 🇮🇩 and Paris 🇫🇷, each with clearly-labelled *sample* per-day and one-off estimates
- **Travel styles** — Backpacker (×0.55), Comfort (×1) and Premium (×1.9) scale the preset's daily costs
- **Full cost model** — days, travelers, lodging/food/transport/activities per day per person, plus one-off flights, visa, insurance and other costs, and a contingency percentage
- **Live results** — total, per person, per day and per-person-per-day, with a category breakdown bar chart (amount + % of total)
- **Currency selector** — USD / EUR / EGP using clearly-labelled *static demo rates* (1 USD = 0.92 EUR = 48 EGP); all inputs stay in USD base so switching currency never distorts your figures
- **Saved scenarios** — save named plans to `localStorage`, load or delete them later (up to 20 kept)
- **Copy summary** — one click copies a plain-text budget summary to the clipboard
- Responsive layout: two columns on desktop, single column on phones

## How the maths works

```
daily costs   = (lodging + food + transport + activities) × days × travelers
one-off costs = (flights + visa + insurance + other) × travelers
total         = (daily + one-off) × (1 + contingency %)
```

Example (the default Istanbul preset, 5 days, 2 travelers, 10% contingency — as shown in the screenshot):

| Category | Amount |
|---|---|
| Lodging | $550.00 |
| Food | $350.00 |
| Transport | $120.00 |
| Activities | $200.00 |
| Flights | $640.00 |
| Visa & insurance | $170.00 |
| Contingency (10%) | $203.00 |
| **Total** | **$2,233.00** ($1,116.50 per person · $223.30 per person/day) |

## Tech & design decisions

- Plain HTML, CSS and vanilla JavaScript — zero external dependencies, works offline and from `file://`
- Single source of truth: `compute()` derives every figure from the input fields, and `render()` paints totals + bars from that one result, so numbers can never disagree
- Warm teal/sand travel palette with a serif display font, deliberately avoiding the generic purple-gradient look
- Scenarios are stored as the raw field values, so loading one restores the exact inputs rather than a frozen total
- Clipboard copy degrades gracefully with a status message where the Clipboard API is unavailable

## Project structure

```
trip-budget-planner/
├── index.html      # page structure
├── css/style.css   # all styling (responsive)
├── js/main.js      # presets, budget maths, scenarios, clipboard
├── screenshot.png
└── LICENSE
```

## Getting started

Open `index.html` in any modern browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server
```

## Roadmap

- [ ] More destination presets and a custom-preset editor
- [ ] Optional live exchange-rate fetch (with the static rates as fallback)
- [ ] Shareable scenario links via URL parameters
- [ ] Export a scenario as CSV/PDF

## Disclaimer

Demo project. Preset prices are sample estimates invented for illustration — not quotes — and the exchange rates are static demo values, not live rates. Always check real fares, hotel prices and exchange rates before booking. Nothing leaves your browser; scenarios live only in `localStorage`.

## License

MIT — see [LICENSE](LICENSE).
