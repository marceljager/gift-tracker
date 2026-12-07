# christmas-list: working guide

> A phone-first Christmas gift tracker: a static Vite + React 19 + TypeScript single-page app with no server and no account. Everything the user enters lives in their own browser, so a bug in saving or loading loses data nobody can restore. When in doubt, read a nearby component and mirror its shape.

## Source-of-truth docs

@PRODUCT.md

@DESIGN.md

`PRODUCT.md` says what each feature does; `DESIGN.md` says how the app looks. Read the relevant one before you build a feature or touch UI: new work must match it.

- **IMPORTANT: if a request contradicts either file, stop before you write the conflicting code.** Quote the rule and its section, say how the request differs, and ask which way to go. Never pick for the user and never implement a compromise. If they confirm, implement it _and_ update the file in the same change.
- A contradiction is: removing a feature or a rule, changing what is saved or where, adding a colour, type size or pattern the design doesn't have, or changing how a shared piece looks everywhere.
- **YOU MUST update `PRODUCT.md` when a feature changes and `DESIGN.md` when a visual pattern changes**, in the same change. Refactors and bug fixes touch neither.

## Commands

```bash
npm install
npm run dev -- --host            # Vite dev server; open the Network address on a phone
npx tsc -b                       # typecheck only (npm run build runs it first)
node --test 'src/lib/*.test.ts'  # unit tests, Node's own runner on the .ts files
npm run lint                     # oxlint (.oxlintrc.json)
npm run build                    # tsc -b, then vite build into dist/
npm run preview                  # serve dist/ (service worker on)
```

- `npm test` runs `node --test src/lib/`, which Node 24 rejects ("Cannot find module …/src/lib"). Until the script changes, run the glob above.
- **A change isn't done until typecheck, the tests and the build pass and lint reports no errors.** Lint currently reports `react(refs)` warnings in `src/App.tsx`; don't add new ones.
- Check UI on a phone-sized viewport and in all three themes (Settings → Theme).
- Deploy: `.github/workflows/pages.yml` builds on every push to `main` (Node 22, `GITHUB_PAGES=true`, so `vite.config.ts` sets `base` to `/gift-tracker/`) and publishes `dist/` to GitHub Pages. Nothing else runs in CI: no tests, no lint.
- TypeScript is 7 (`typescript ~7.0`). `src/**/*.test.ts` is excluded from `tsconfig.app.json`, so tests are typechecked only by running them.

## Folders

```
src/
├── main.tsx          ← mounts <App/>, registers public/sw.js in production only
├── App.tsx           ← all app state, hash routing, the tab bar, the sheets and the remove dialog
├── index.css         ← Tailwind 4 theme: tokens, the three themes, custom variants and utilities
├── lib/
│   ├── gifts.ts      ← Gift / Person types, steps, load/save (localStorage + IndexedDB), parsePrice, cleanLink, totals
│   ├── gifts.test.ts ← node:test unit tests for gifts.ts
│   ├── settings.ts   ← Settings (theme, lang, countdown, prices), loadSettings/saveSettings, usePrices, countdown maths
│   ├── i18n.ts       ← en and cs dictionaries, useT()
│   └── utils.ts      ← cn()
└── components/
    ├── overview.tsx     ← home: Progress card, Countdown, Money strip, Welcome, EmptyState
    ├── person-card.tsx  ← list tile, person page (hero, ideas, Sorted card), step trackers, menus
    ├── packages.tsx     ← Shopping tab: to-buy list grouped by shop, deliveries
    ├── stats.tsx        ← Stats tab
    ├── sheets.tsx       ← bottom drawers: add/edit gift, add/edit person, the + chooser, SettingsPanel
    ├── photo-crop.tsx   ← square crop step for a picked photo
    ├── plus-button.tsx  ← the raspberry +
    ├── naive.tsx        ← every icon and drawing (hand-drawn doodles, faces, snowfall, RoughFilters)
    └── ui/              ← shadcn/ui (radix-nova style) primitives
public/               ← sw.js, manifest, icons
```

There is no router: the screen comes from `location.hash` (`#/p/<id>`, `#/stats`, `#/packages`, `#/settings`, else the list). Every screen and sheet is driven from `Screen` in `App.tsx`. Opening a screen pushes a history entry with a `depth`, and tabs replace each other, so the phone's back gesture stays inside the app. Keep that when you add a screen: add it to `PAGES` and `DEPTH`.

## Data and storage

- **IMPORTANT: users' lists exist only in their browser.** People without photos are stored in `localStorage['christmas-list:v1']`, photos in IndexedDB (`christmas-list` database, `photos` store, key `all`), and settings in `localStorage['christmas-list:settings']`. Never rename a key or a stored field. A new field is optional, and `load()` / `loadSettings()` must still read every list saved before it.
- `save()` keeps photos in the list until IndexedDB has them, so a failed photo write loses nothing. Keep that order if you touch it.
- Input is untrusted at the edge: links go through `cleanLink` (http/https only), prices through `parsePrice`, and a photo is shown only if `isPhoto` passes (our own JPEG data URLs). Photos come from `toPhoto` (square, at most 960px).
- `Person.done` is set by hand only: never derive it from gift steps.
- Every price or spending view reads `usePrices()` and renders nothing when prices are off. Turning prices off never deletes a stored price.
- A handmade gift (`craft`) shares the `bought` step, but it reads "Crafted" (`stepWord`) and never appears in deliveries (`parcelsOf`).

## Code rules

- Function components with named exports; `App.tsx` alone has a default export. The props type is inline or local, not exported.
- Imports use the `@/` alias for `src/`.
- **Every user-facing string goes in `src/lib/i18n.ts`, in both `en` and `cs`**, read with `const t = useT()`. `cs` is typed as `Dict`, so a missing key fails typecheck. Counts are functions: Czech needs three forms (`cs3`: 1 / 2–4 / 5+), English two (`en2`).
- Icons are the doodles in `naive.tsx` (`icon([...paths])` for a new one), imported under the Lucide name they replace (`CheckDoodle as Check`). `lucide-react` is used only inside `components/ui/`.
- Use the shadcn primitives in `components/ui/` (`Drawer`, `DropdownMenu`, `AlertDialog`, `Input`, `Textarea`, `ToggleGroup`); restyle them at the call site, not in the primitive.
- Comments explain a _why_ the code can't show, in one or two lines; the codebase writes them in plain sentences. No section dividers, no TODOs, no history ("used to…").

## Styling

- Tailwind 4 with no config file: tokens, variants and utilities live in `src/index.css`.
- **Colours only through tokens**: `ink`, `canvas`, `panel`, `paper`, `orange` (the action colour), `violet`, `gold`, `title`, `highlight`, `past`, `muted-foreground`, `destructive`. Each theme block (`:root` = Berry, `[data-theme="night"]`, `[data-theme="christmas"]`) sets their values. A new colour is a new token in all three. Raw hex appears only where the value must stay the same in every theme (the theme swatches in Settings, the presents around a done person).
- Theme-specific styles use the `night:` and `christmas:` variants. The iPhone Duo run from the home screen uses `duo:`, `duo-open:` and `duo-closed:` (viewport ranges in `index.css`).
- House utilities: `display` plus a size (`status-type`, `section-heading`, `stat-number`, `compact-heading`), `body-lead`, `capsule` (48px pill), `pop` (hover grow and glow for every coloured action), `dotted`, `rough` / `rough-sm` (the hand-drawn wobble), `scroll-fade`.
- Every corner is a squircle (`corner-shape` is set globally). Nested radii stay concentric: outer = inner + padding.
- Respect the safe areas: page padding uses `env(safe-area-inset-*)`, as the `wrap` class in `App.tsx` does.

## Motion and accessibility

- Motion comes from `motion/react` and `@animate-ui/react`. Use the timing helpers (`useTempoTransition(spring.reflow)`, `transition.fade`) rather than new spring numbers. `ReducedMotionConfig` wraps the app. CSS loops need `motion-reduce:animate-none`.
- A row that moves between groups keeps one `layoutId` (`person-<id>`, the gift id), so it glides to its new place. Keep it when you restructure a list.
- Icon-only buttons need an `aria-label` from `t`. State goes through ARIA (`aria-pressed`, `aria-checked`, `aria-current`), not colour alone. Keep the global `:focus-visible` outline. Hit targets are at least 44px on touch rows.
- Sheet fields never autofocus: the keyboard opens only when a field is tapped. Only the rename-in-place field on the person page takes focus, because the tap asked for it.

## Tests

Pure logic in `src/lib/` gets a `node:test` case in a colocated `*.test.ts` (`node:assert/strict`). There are no component or browser tests: check UI changes in the running app.

## Git

- Work on a branch; `main` deploys on push.
- Commit subjects are short and plain, naming what the user sees (`Shopping page with store/online choice, …`); docs-only commits start with `docs: `.
- Don't commit `dist/`, and don't edit `package-lock.json` by hand.

## Don't touch

- `components/ui/*` beyond what shadcn generates, unless every caller needs the change.
- `public/sw.js` cache name (`gifts-v1`) and the storage keys above, unless you're writing a migration.
- `.impeccable/`: design-tool state, not app code.

## Keeping these instructions current

When the user corrects _how work should be done_ and the instruction that should have covered it was missing, ambiguous or misread, fix it here in the same turn and report the edit in one line. Do the same when the code moves past what a line says.

- Route it: code, tooling, workflow → this file; what a feature does → `PRODUCT.md`; how it looks → `DESIGN.md`.
- Sharpen the line that failed instead of adding a second rule beside it.
- Describe the current state only: no dates, no "previously / now", nothing that no longer exists.
