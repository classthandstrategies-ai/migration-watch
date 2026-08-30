# BLUEPRINT — Migration Watch

> Cold-start handoff. Read this top to bottom and you'll know what this project
> is, what changed most recently, why the non-obvious choices were made, and the
> single clearest next step.
>
> **Last updated:** 2026-08-22 · **Branch:** `expand-dataset-and-redesign`

---

## 1. What this project is

**Migration Watch** is a static React + Vite site that replays **real, recorded
animal-migration tracks** on a world map. Every line on the map is genuine
GPS/Argos telemetry pulled from [Movebank](https://www.movebank.org) — the
public data API and the Movebank Data Repository — with the original DOI,
citation and licence carried through to the UI.

**Core promise — nothing is fabricated.** Coordinates and timestamps are passed
through verbatim (only downsampled for rendering and rounded to 4 decimals).
This principle constrains every data decision below: we only ship species that
have real, openly-licensed tracking data. We do **not** invent routes.

- **Stack:** React 18, Vite, Tailwind (v4, `@theme` tokens in `src/index.css`).
- **Design system:** "Evergreen" — warm linen canvas, bone cards, ink-black
  actions, one sage-mint botanical accent, Playfair Display serif headlines over
  Rubik body. Full spec in [DESIGN.md](DESIGN.md); tokens in
  [tokens.json](tokens.json) / [variables.css](variables.css) / [theme.css](theme.css).
- **Deploy:** GitHub Pages auto-deploy (`.github/workflows/deploy.yml`); Vercel
  config also present (`vercel.json`).

### Data pipeline (two-stage, both under `scripts/`)

1. **`fetch-repository.mjs`** (`npm run fetch:data`) — downloads curated Movebank
   packages into `scripts/raw/repo_<id>.json` (git-ignored, ~42 MB). Each target
   is pinned by `uuid` (preferred) or resolved by `query` + `match` against the
   repository search API.
2. **`build-dataset.mjs`** (`npm run build:data`) — transforms `scripts/raw/*`
   into the committed, compact `src/data/tracks.json` the app ships. Per-study
   `take` / `minPoints` / `minKm` filters drop residents and sparse tracks.

**Adding a species requires an entry in BOTH files** (a `TARGET` in
`fetch-repository.mjs` and a matching `STUDIES` entry in `build-dataset.mjs`),
then re-running fetch + build.

### Key files

| Area                                               | File                             |
| -------------------------------------------------- | -------------------------------- |
| App shell, state, filter→map wiring                | `src/App.jsx`                    |
| Species panel: search / chips / sort / scroll list | `src/components/Legend.jsx`      |
| Selected-track detail (stat strip)                 | `src/components/DetailPanel.jsx` |
| Player: transport / scrubber / speed               | `src/components/Timeline.jsx`    |
| Map rendering                                      | `src/components/WorldMap.jsx`    |
| Dataset decoration, palette, filter/sort helpers   | `src/lib/dataset.js`             |
| Shipped data                                       | `src/data/tracks.json`           |

---

## 2. What was built this session

### 2a. Dataset expanded 13 → 22 real species (174 individuals)

Added 9 new genuinely-migratory, openly-licensed species, each pinned by UUID:
**Common Crane, Montagu's Harrier, European Honey Buzzard, Red Knot, Gull-billed
Tern, Loggerhead Turtle, Whooper Swan, Plains Zebra, Pronghorn.** Spread across
birds (shorebirds, raptors, waterfowl), mammals (zebra, pronghorn) and a second
reptile (loggerhead).

Pipeline hardening in `fetch-repository.mjs`:

- **CLI id-filter** — `node scripts/fetch-repository.mjs crane zebra` fetches only
  named targets, so re-running for new species doesn't re-download the working set.
- **curl fallback** in `downloadText()` — Node's `fetch` (undici) was dropping the
  keepalive connection ("terminated") on the larger CSVs; curl streams them
  reliably.

### 2b. UI redesign (references pulled from Mobbin MCP)

The dataset jump made a flat sidebar list of 22 species unusable, so the sidebar
was rebuilt on patterns taken from real Mobbin screens (map/list products like
komoot & Tripadvisor; media players like VEED, Descript, Kajabi):

- **`Legend.jsx`** — search field + taxonomic filter chips with counts
  (`All 22 · Birds 14 · Mammals 6 · Reptiles 2`) + result-count header + sort
  (Distance recorded / A–Z / Most tracked) + independently scrolling list.
- **`DetailPanel.jsx`** — komoot-style horizontal stat strip (`km recorded | days
| fixes`) with the live "position date" broken out into a sage-mint band (it's
  the one value that moves as the replay runs).
- **`Timeline.jsx`** — restart + play transport, percent ruler under the scrubber,
  playback speed as a bordered segmented control.
- **`App.jsx`** — sticky sidebar, "Show all" reset, and stale "two studies" copy
  fixed to reflect 22.

### 2c. Tooling fix — macOS AppleDouble noise

The repo lives on an exFAT volume, which spawns `._*` sidecar files and flips the
executable bit on files. Fixed:

- `**/._*` ignored in `eslint.config.js`, `.prettierignore`, `.gitignore`.
- `git config core.fileMode false` set locally so exFAT permission-bit flips
  (100644→100755) don't show as spurious diffs.

---

## 3. Decisions & rationale (the non-obvious ones)

- **"Expand real & cited," not "map all migratory species."** There are thousands
  of migratory species but open tracking data exists for only a few hundred.
  Mapping "all" would mean fabricating coordinates — which breaks the core
  promise. Chosen direction: grow the real, cited set. (User-confirmed.)
- **Three species dropped, on purpose:**
  - _Bar-tailed godwit_ — its package is **geolocator** data with non-standard
    columns the CSV parser doesn't read. Would need a custom parser.
  - _Egyptian vulture_ (104 MB) and _long-billed curlew_ (205 MB) — only location
    files exceed the 35 MB `MAX_BYTES` cap in `fetch-repository.mjs`.
- **Palette expanded 16 → 24 colors** (`src/lib/dataset.js`) — with 22 species and
  `i % PALETTE.length`, species 17–22 would have shared exact hues with 1–6.
- **Filter drives the MAP as well as the list.** First pass filtered only the list
  while the map still drew all tracks. Filter state was lifted into `App.jsx`
  (`filterStudies` in `src/lib/dataset.js`; `mapVisible` intersects filter ∩
  toggles) so list and map always show the same set.
- **"Distance recorded," not "Longest journey."** ⚠️ See caveat below.

---

## 4. Current status

- **22 species / 174 individuals** live in `src/data/tracks.json`.
- **Committed & pushed:** all of the above is on `expand-dataset-and-redesign`
  (HEAD `b81b051`), which is **up to date with `origin`** and **4 commits ahead of
  `main`**. Working tree is clean.
- **Quality gates pass:** `npx eslint src/` exits 0; `npx vite build` succeeds
  (~1.5 s). No console errors in the browser; filter/detail/timeline verified
  interactively.
- **No open PR** for the branch yet.

---

## 5. Known issues / caveats (read before trusting numbers)

1. **`distanceKm` is cumulative path length, not migration distance.** It sums
   _every_ fix-to-fix hop over the whole tracking period, including daily
   foraging — so figures like _Osprey 390,992 km_ or _Montagu's Harrier 534,030
   km_ are real but misleading to a lay reader (that's ~13× Earth's
   circumference). This **predates this session** (Osprey was already like this at
   `main`). The sort label was softened to "Distance recorded" and rows say
   "X km recorded", but the underlying figure is unchanged. A proper fix =
   compute seasonal migration distance or net displacement in `build-dataset.mjs`.
2. **Bundle >900 KB** — Vite warns; `tracks.json` is bundled in. Could code-split
   or load data async.
3. **5 files fail `prettier --check`** (pre-existing, unrelated): `DESIGN.md`,
   `README.md`, `theme.css`, `tokens.json`, `variables.css`. Not auto-fixed to
   avoid burying real diffs. Run `npx prettier --write` on them if desired.
4. **exFAT volume** — fresh clones on a non-HFS volume will regenerate `._*`
   files and may need `git config core.fileMode false` re-set locally (it's not a
   committed setting).
5. **Geolocator data unsupported** — the CSV parser only reads standard Movebank
   GPS/Argos columns.

---

## 6. THE NEXT STEP

**Open a PR from `expand-dataset-and-redesign` → `main` and merge it.** The branch
is 4 commits ahead, fully pushed, green, and verified. Nothing else is in flight.

```bash
gh pr create --base main --head expand-dataset-and-redesign \
  --title "Expand to 22 species + Mobbin-informed redesign" \
  --body "See BLUEPRINT.md §2 for scope."
```

**Optional follow-ups** (in rough priority): fix the misleading distance metric
(§5.1) · add bar-tailed godwit via a geolocator parser · run prettier on the 5
files (§5.3) · code-split the bundle (§5.2).
