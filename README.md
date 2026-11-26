# StatNusa — Indonesia in Numbers

[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun)
[![make.fun](https://img.shields.io/badge/built_with-make.fun-green)](https://make.fun)
[![make.fun](https://img.shields.io/badge/offline--first-no_network-red)](https://make.fun)

**StatNusa** is an original, fully offline national statistics site about
Indonesia. It presents real published figures for 2020–2025 — population,
economy, labour, prices, health, education and regions — with hand-drawn
canvas charts, sortable and downloadable tables, a year selector, chart-type
toggles and province search. Nine hash-routed sections, each reached by a
link; desktop layout plus a responsive phone layout; zero network requests.

## Highlights

- **Real figures** — population 281.6m (2024), nominal GDP Rp 22,139 trillion
  (2024), GDP growth 5.03% (2024), unemployment 4.76% (Feb 2025), inflation
  1.57% (Dec 2024), poverty 8.57% (Sep 2024), life expectancy 71.3 years
  (2024), adult literacy 96.5% (2024). Sources: Statistics Indonesia (BPS),
  Bank Indonesia, World Bank, United Nations, UNDP, OECD PISA, APJII.
- **Every control works** — section navigation, year selector, bar/line chart
  toggles, sortable table columns, live province search, CSV downloads.
- **Offline by design** — system fonts only, no CDN, no external images, no
  tracking. All charts are drawn in code (canvas + SVG).

## Run it

```sh
# serve app/ with any static server, e.g.:
python3 -m http.server 8080 --directory app
# then open http://localhost:8080
```

## Build the entry (dossier)

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) validates the entry first —
3–4 screenshots of at most 256 KiB each, `app/` within the file and byte
limits — then copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` via the vendored `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html`, `app/style.css`, `app/main.js` — the site
- `app/data.js` — all published figures, with sources
- `screenshots/` — real renders of the site (desktop + phone)
- `main.ts` — entry program; `vendor/makefun-frontend.ts` — make.fun dossier library (copied unchanged from the kit)

## License

MIT — see [LICENSE](LICENSE).

---
*Built with [make.fun](https://make.fun/?ref=vrw8s2cx) — enter the bounty and build your own: https://make.fun/?ref=vrw8s2cx*
