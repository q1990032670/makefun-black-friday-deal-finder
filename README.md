# Deal Board

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/q1990032670/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/q1990032670/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder of 38 real deals from Amazon, Best Buy, Walmart, Target and Kohl's — each with its store link, sale price, usual price, discount, check time and source, plus an honest verdict on whether it is really a deal. Every price was read live from a deals source that names the store, in this session on Black Friday, Nov 27, 2026. Total savings across the board: $6,712.61.

## What it does

- **The board** — all 38 deals as cards, each with product, store, sale price, usual price, discount, amount saved, check time and a store link.
- **Search and filters** — live search, plus filters by category, store and minimum discount, that actually work.
- **Sorting** — biggest discount, biggest saving in dollars, lowest price, or name A–Z.
- **Verdicts** — every deal is labelled Real deal (50%+ off), Strong price, Good price or Routine cut, with the evidence on its detail page.
- **Deal pages** — one page per deal with the full facts, why it earned its verdict, and a same-product comparison across stores where the product is sold in more than one place (Dyson V9, MacBook Air M5, AirPods Pro 3).
- **Phone layout** — the board and filters reflow cleanly at 390px wide.

No build step, no libraries, no network requests at runtime: the site is plain static files under `app/`, and the deals live in its own `app/data.js`.

## Run it

Open `app/index.html` in a browser, or serve `app/` with any static server. Hash routes: `#/` for the board (filters in the hash, e.g. `#/?sort=saving`), `#/deal/<id>` for one deal.

## Data sources

Yahoo Shopping's Black Friday live blog, Tom's Guide, Popular Science, Mashable, BuzzFeed, GeekyGoo, DealNews, Neeshu, CW93WA, PhillyVoice, Best Buy's Nov 17 Black Friday announcement, and Target's own listings — each deal page names its source and the time its price was checked (2026-11-27T07:05:00Z). Prices move fast on Black Friday; confirm the price at the store before you buy.

## Layout

- `app/index.html` — page shell, header, footer
- `app/style.css` — design: dark header, red deal accent, card grid
- `app/data.js` — the 38 verified deals
- `app/views.js` — card, list, detail and cross-store comparison renderers, verdict logic
- `app/main.js` — hash router, filters and sorting
- `main.ts` — hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `shots.json` — the four screenshot definitions
- `screenshots/` — renders of the site taken in headless Chrome

## License

MIT — see `LICENSE`. This site is an independent roundup and is not affiliated with any store.
