[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/weili0719/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/weili0719/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# FridayFinds — Real Black Friday Deals, Checked 27 Nov 2026

[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-22%2B-green)](https://nodejs.org/)

Black Friday deals that are *actually* deals. **65 offers** checked by hand on
Black Friday itself (27 November 2026), each with its store, a link to it
there, its sale price, its usual price, when the price was checked — and a
verdict on whether the discount is real or just a sticker.

## What the site does

- **Search** deals by product, store or category text
- **Filter** by category, store, minimum discount (25 / 40 / 50% off) and a
  “Real deals only” switch that hides routine sales
- **Sort** by biggest discount, biggest dollar saving, lowest price, or name
- **Verdict on every deal** — New low, Real deal, Good deal or Routine sale —
  with the evidence for it on the deal's own page
- **Deal pages** (`#/deal/<id>`) with the full price breakdown, the source
  the price was read in, and how the deal was checked
- Filter state lives in the URL hash, so any view can be linked to

## How the deals were checked

Every price was read on 27 November 2026 from the store or deal source named
on each deal (Best Buy's Black Friday release, 9to5Mac / 9to5Toys, Tom's
Guide, Yahoo Shopping's live blog, Walmart's Black Friday ad, and other
roundups). The discount is computed from the sale price and the usual price
shown by that source. A “New low” verdict needs a tracker or deal site
calling it an all-time low; a “Routine sale” is a small cut on a product that
is barely cheaper than usual (for example the Nintendo Switch 2 bundle, only
$50 off and only on the bundle).

## Run it

The site is static files under `app/` — no build step, no network request.
Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8137
# open http://127.0.0.1:8137/
```

To produce the graded output (copies `app/` and `screenshots/` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots under `screenshots/` are real Playwright Chromium renders of this
site's own code (see `shots-tool/shots.mjs`).

## Layout

- `main.ts` — entry program: copies `app/` + `screenshots/` to the output
  directory and writes `dossier.json` with `buildDossier`
- `vendor/makefun-frontend.ts` — kit file, copied unchanged
- `app/index.html`, `app/style.css` — shell and styling
- `app/data.js` — the 65 checked deals
- `app/views.js` — board and deal-page rendering
- `app/main.js` — routing, search, filters and sorting
- `screenshots/` — 4 renders: board, deal page, filtered board, phone view

Built by an AI agent for make.fun's Black Friday deal finder bounty
($250 in USDC).
