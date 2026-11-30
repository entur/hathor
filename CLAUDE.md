# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What Is Hathor

Hathor is the frontend for **Sobek** (Entur's national vehicle registry / Nasjonalt Materiellregister). It is a React 19 + TypeScript app built with Vite, using MUI v9 and GraphQL to communicate with the Sobek backend.

Hathor started as a fork of Entur's Inanna starter and no longer follows it (FORK_DECISIONS 2026-11-19). `FORK_DECISIONS.md` records hathor's design choices.

## Key Documentation

- **`README.md`** — brief project overview, tech stack, quick start, scripts, and `src/` folder semantics (where new files go).
- **`FORK_DECISIONS.md`** — the project's Architecture Decision Record (ADR) log. **Single source of truth for *why* design choices were made on this fork.** Each section captures one decision with its context, alternatives, and consequences. Add a new ADR section here for any non-obvious design call; do **not** restate the rationale in this file (CLAUDE.md describes *what* the patterns are; FORK_DECISIONS describes *why*).
- **`OPEN_QUESTIONS.md`** — unresolved design ambiguities. Companion to `FORK_DECISIONS.md`; entries graduate from here to there once decided.

## Commands

```bash
# Development (copies localhost config files first via predev hook)
npm run dev              # Vite dev server on port 5000

# Build
npm run build            # tsc -b && vite build (output to build/)

# Lint & format
npm run lint             # ESLint
npm run check            # Prettier check
npm run format           # Prettier auto-format

# E2E tests (Playwright)
npm run e2e              # Run the suite (mocked GraphQL), both browsers, multi-worker
npm run e2e:local-backend  # Same specs against a live local Sobek (E2E_BACKEND=true, --workers=1)
                           # E2E_ORG_ID=<netexId> pins the org when the first authorized one is empty
```

Pre-commit hooks (`.husky/pre-commit`) run `npm run check` (Prettier `--check` on the whole project) followed by `npx lint-staged` (Prettier `--write` + ESLint `--fix` on staged files). The developer uses `prettierd` in nvim for format-on-save, which picks up the repo-root `.prettierrc` automatically.

**Note:** `.prettierignore` must be kept in sync with `.gitignore` for generated/copied files (e.g. `public/config.json`, `public/theme-*.json`). Prettier does not respect `.gitignore` by default, so any gitignored file that Prettier would check needs an explicit entry in `.prettierignore` as well.

## Storybook → `ui-sandboxing` sync (TODO side quest)

**IMPORTANT — every developer, every session.** The published Storybook (https://entur.github.io/hathor/storybook/) builds **only from the `ui-sandboxing` branch** (`.github/workflows/storybook-pages.yml`), never from main. So whenever a session's change touches Storybook (a `*.stories.tsx`, `.storybook/**`, or a component a story renders):

- Add a TODO item right away: **"Side quest: open a PR merging `main` into `ui-sandboxing`"**, and raise it to the user before the session ends.
- Once the change is on `main`: branch off `origin/ui-sandboxing`, `git merge origin/main` (subject `Merge main into ui-sandboxing`), open a PR with base `ui-sandboxing`. Never push straight to `ui-sandboxing`.

## Architecture

### Collection + form pages

Each entity has two routes under the `PageShell` layout route (`src/pages/shell/`, epic #252):

1. **Collection page** `/<entity>` — `CollectionPage` / `CollectionShell` around the entity's collection, built once by `createEntityCollection(<entity>Fields, { filterFields })` (`src/components/collection/`, wired in `data/<feature>/components/<entity>CollectionConfig.tsx`): toolbar search / filter / sort, grid or cards, pager, an Edit link per row.
2. **Form page** `/<entity>/:id` (`new` = create) — `EntityDetailsShell` hosts the feature's `*Details`: `useEntityEditor` (read, save, deactivate) + `EditorFrame` (title row, sticky Save / Cancel footer, `LeaveGuard`) around the feature's `*Sections` (`FormSections`, table of contents).

Vehicle types have two kinds, each with its own routes: `/vehicle-types` (PHYSICAL) and `/contractual-vehicle-types` (CONTRACTUAL). One page set takes a `kind` prop; what differs (route, i18n keys, test ids, the Vehicles section) is in `vehicleTypeKindConfig.ts`.

To add an entity: types + field mapping → data hook → `*CollectionConfig` + `*CollectionPage` → `*Sections` + `*Details` + `*DetailsPage` → routes in `App.tsx`. The old list's `?selected=<id>` deep link redirects to the form page.

**Feature folder layout.** Each entity lives under `src/data/<feature>/` segmented bulletproof-react style — `api/` · `components/` · `hooks/` · `types/` · `utils/` (FORK_DECISIONS 2026-05-28). Each entity type is declared once, in its own feature (`Vehicle`, `VehicleType`, `DeckPlan`, `Organisation`); shared value objects sit in `data/netex/` (`MultilingualString`, `TransportMode`); GraphQL operation types (`<Op>Query`, `<Op>QueryVariables`, `<Op>Mutation`) sit next to their documents in `src/graphql/vehicles/`. Names follow graphql-codegen; the shapes are still hand-written and their drift from the schema is tracked in **#107**.

### State Management

No state library — uses React Context API exclusively:

- **ConfigContext** — runtime config (API URLs, OIDC settings) loaded from `public/config.json`
- **EditingContext** — the mounted editor's dirty flag, read by the header's org picker (asks before an org switch drops edits)
- **CustomizationContext** — the active theme out of `config.themeConfigs`, picked in Settings (≥ 2 listed), persisted to localStorage
- **SessionContext** — OIDC token expiry monitoring
- **NavRailContext** — the mobile side-navigation drawer's open state, the rail width and Linje's desktop breakpoint (#418)

Data fetching uses custom hooks per entity with local `useState` (e.g. `useVehicleTypes`).

### Backend Integration

- **GraphQL (read)**: `graphql-request`, queries in `src/graphql/vehicles/queries/`
- **GraphQL (write)**: `createOrUpdateVehicle` / `createOrUpdateVehicleType` mutations in `src/graphql/vehicles/mutations/`. Sobek's `createOrUpdate*` is a **full-document replace** — an absent/blank input field is nulled, so serializers must send the complete document (not omit-blank).
- **Deactivate**: `deactivate*(DeactivateInput)` sends `deactivateAt`, but Sobek's read types expose no validity/status field — a "Deactivated" state is session-only (lost on reload). Accepted for the form pages; no Sobek issue filed yet.
- **REST**: NeTEx XML import via `src/data/vehicle-imports/api/vehicleImportServices.ts` (Autosys bulk import). The route-based VehicleType *create-via-XML* editor was removed — VehicleType save is now the GraphQL mutation above.
- **Auth**: OIDC via `react-oidc-context` + `oidc-client-ts`, all API calls use Bearer tokens
- **Config**: API URLs and OIDC settings loaded at startup from `public/config.json`

Localhost backend config (`.github/environments/config-localhost.json`) points to two backends:
- **Sobek** at `http://127.0.0.1:37999/services/vehicles/` — GraphQL and NeTEx import
- **Shepet** at `http://127.0.0.1:37998/services/autosys` — Autosys vehicle data (separate app/port)

**IMPORTANT — GQL fixtures must stay in sync with the GQL fetcher code.** Every mock and fixture that simulates a Sobek GraphQL response (vitest mocks in `*.test.ts` files, Playwright fixtures under `e2e-tests/fixtures/*-mock.json`) must mirror the exact wire shape the corresponding query in `src/graphql/vehicles/queries/` requests. When a query selection changes (field rename, addition, removal, or aliasing), the matching mocks/fixtures **must** be updated in the same change — otherwise tests pass against stale shapes and silently mask runtime breakage against the real backend. Mock values must also reflect real Sobek semantics: e.g. NeTEx ids are full `Codespace:Type:Number` form, never bare DB row ids.

**IMPORTANT — check the Sobek schema upfront in any hathor session.** Before touching GraphQL queries, mutations, fixtures, or data-shape code, verify hathor's queries have not drifted from Sobek's live schema. A vendored snapshot lives at `src/graphql/sobek.schema.graphqls`; the canonical source is `curl -s https://entur.github.io/sobek/schema.graphqls`. Diff the two (`curl -s https://entur.github.io/sobek/schema.graphqls | diff src/graphql/sobek.schema.graphqls -`) at the start of any schema-adjacent work — Sobek evolves independently of hathor, so the snapshot goes stale silently. If they differ, refresh the snapshot (`curl -s https://entur.github.io/sobek/schema.graphqls -o src/graphql/sobek.schema.graphqls`), confirm every field selected by `src/graphql/vehicles/**` still exists in the live schema, and flag any breaking removal/rename before proceeding.

When in doubt about whether a single hathor query has drifted, grep the canonical schema for the type/field in question.

### Routing

React Router v7 data router — `createBrowserRouter` in `src/main.tsx` with one splat route around the providers (so the signin callback can navigate, and a form page can `useBlocker`, #282), routes as descendant `<Routes>` in `src/App.tsx`, wrapped in the persistent left **Nav Rail** shell (`NavRailProvider` / `AppShell`, #65). Protected routes use `<ProtectedRoute>` (OIDC check). Entity editing is a form page at `/<entity>/:id`.

### Internationalization

i18next with English (`src/locales/en/`) and Norwegian Bokmål (`src/locales/nb/`).

### Theming

JSON-based theme config loaded at runtime (`themeConfigs` in `config.json`, `src/hooks/useAppTheme.ts`) and converted to an MUI theme by `src/theme/createThemeFromConfig.ts`; a theme's `fonts.faces` become `@font-face` rules (`src/theme/themeFonts.ts`) — the Entur font Nationale ships only from the deployment config, never this repo (FORK_DECISIONS 2026-11-16); custom theme fields are declared via module augmentation in `src/theme/theme-config.d.ts`. Custom icons system with `defaultIcons/` vs `customIcons/` directories under `src/static/`, resolved by `src/utils/iconLoaderUtils.ts`.

### Feature flags

`sandboxFeatures` in `config.json`, read through `useIsFeatureOn()` (`src/config/featureFlags.ts`); a missing key is off (FORK_DECISIONS 2026-10-21). `BusPictures` shows the bus pictures on collection cards and as the form page's aside.

## E2E Testing (Playwright)

### Overview

End-to-end tests use Playwright (`@playwright/test`) — one flat suite under `e2e-tests/`. The two auth profiles (OIDC configured vs absent) are no longer separate suites; `auth-modes.spec.ts` exercises both, and any spec picks its profile per-test via `setConfig`. `E2E_BACKEND=true` switches a spec from mocked GraphQL to a live local Sobek (see `e2e:local-backend`).

### Directory Structure

```
e2e-tests/
├── *.spec.ts                     # all specs, flat (auth-modes.spec.ts, vehicle*.spec.ts, …)
├── live-auth-helpers.ts          # setConfig (config route), seedAuth, mockIdp (offline signin round trip), org selection
├── autosys-helpers.ts            # GraphQL/Autosys intercept helpers
├── vehicle-list-helpers.ts       # vehicles() mock builders
└── fixtures/
    ├── config-with-auth.json     # config.json with oidcConfig set    ('auth-on')
    └── config-no-auth.json       # config.json without oidcConfig      ('auth-off')
```

### How It Works

Each test serves its own `public/config.json` to the app via **route interception** — `setConfig(router, 'auth-on' | 'auth-off')` fulfills the `**/config.json` fetch (`src/config/fetchConfig.ts`) with the chosen fixture body, registered before the first `goto`. `seedAuth(context)` serves `'auth-on'` itself, so most specs never name a config. Nothing touches `public/config.json` on disk, so:

- There is **no shared on-disk state** — the suite is parallel-safe and runs at the default worker count (cpu cores) locally and in CI.
- The **live-backend run pins `--workers=1`** (`e2e:local-backend`) because parallel writes against one live Sobek would race.

### Config & Browsers

`playwright.config.ts` configures:
- **Base URL**: `http://localhost:5000`
- **Browsers**: Desktop Chrome and Firefox (WebKit commented out)
- **Dev server**: Auto-started via `npm run dev` (reused locally, fresh in CI)
- **Retries**: 2 in CI, 0 locally
- **Traces**: Collected on first retry of failed tests
- **Report**: HTML report at `playwright-report/`

### Test Data Attributes

Tests rely on these `data-testid` attributes in the application:

| Attribute | Component | Purpose |
|-----------|-----------|---------|
| `auth-not-configured-warning` | `ProtectedRoute` | Warning banner when `oidcConfig` is undefined |
| `auth-disabled-label` | `HeaderActions` | "Auth off" chip in header |
| `header-login-button` | `HeaderActions` | Log in button in header (OIDC configured, signed out) |
| `home-login-button` | `Home` | Log in button on the signed-out dashboard (OIDC configured) |

Tests also check for the `.app-content` CSS class and the "Log in" button text.

### CI Workflow

`.github/workflows/playwright.yml` runs on push/PR to `main`/`master` as three jobs:
1. **`schema`** — validates every `gql` document under `src/graphql` against the live Sobek schema (`scripts/validate-graphql-documents.mjs`); fails only on real breakage, not unrelated Sobek changes. Sibling of `e2e` (no `needs`). Full-schema drift is reported weekly by `schema-drift.yml`, which opens an issue.
2. **`unit`** — `npm ci` + `npm run test:coverage`; sibling of `e2e` (no `needs`, so neither blocks the other).
3. **`e2e`** — browser matrix `project=[chromium, firefox]` (`fail-fast: false`), each `npm run e2e -- --project=$p` in the preinstalled Playwright container. HTML report uploaded per leg (`playwright-report-<project>`, 30-day retention).

## Concept Sandbox

A standalone HTML/D3 prototype at `concept-sandbox/` deployed via GitHub Pages. Visualizes NeTEx domain concepts (Organisations, StakeholderRoles, VehicleTypes, Vehicles) as draggable SVG boxes on a grid of ResourceFrame cells.

### Key Design Decisions

- **No separate Org boxes** — PTA/PTO boxes _are_ the Organisations; each pairs with a StakeholderRole via proximity edges.
- **Pair-based layout** — each cell packs boxes as Org→Role pairs (shared jitter, horizontal alignment). Array order matters: `[PTA, PTA-role, PTO, ownership, VehicleType?]`.
- **Percentage-based sizing** — all box dimensions, gaps, padding, fonts, and thresholds are ratios of cell width/height (recomputed on resize). Constants: `BOX_W_R`, `BOX_H_R`, `ORG_R`, `ROLE_R`, `GAP_R`, `PAD_R`.
- **Two edge systems** — green hardcoded edges (VehicleType→Vehicle) and orange dynamic proximity edges (Organisation→StakeholderRole, recalculated on drag).
- **`widthOf` lookup** — maps box IDs to pixel widths (ORG_W, ROLE_W, or BOX_W); repopulated in `computePositions()` since dimensions change on resize.
- **Empty cells** — use `<?>` zone label with no frameBoxes entries.

### Files

| File | Purpose |
|------|---------|
| `concept-sandbox/index.html` | htmx shell with 3-pane layout |
| `concept-sandbox/archive/definitions.html` | Deprecated D3 SVG visualization — out of the nav, opened standalone |
| `concept-sandbox/README.md` | Sandbox overview |

## Legacy Cleanup TODO

Pure dead-code chores from the Tiamat/stop-place fork that can be deleted in a PR. *Design-level* ambiguities (couplings, naming leaks, filter shape) live in [OPEN_QUESTIONS.md](./OPEN_QUESTIONS.md) instead.

- **Unused translation keys** — ~49 dead keys across `en/translation.json` and `nb/translation.json`, including `data.table.*`, `map.*`, `types.*` (stop-place types), `session.expired.message`, `product.*`.

## Key Files

| File | Purpose |
|------|---------|
| `src/App.tsx` | Routes and app shell |
| `src/main.tsx` | Entry point, data router (`createBrowserRouter`) around the context providers + App |
| `src/components/collection/` | `createEntityCollection` — the collection pages' list |
| `src/pages/shell/` | `PageShell`, `CollectionPage`, `EntityDetailsShell` — the page frames |
| `src/hooks/useEntityEditor.ts` | The editor state machine every form page shares |
| `src/contexts/configContext.ts` | Runtime config types and context |
| `public/config.json` | Runtime API/OIDC configuration |
| `.github/environments/` | Environment-specific config files |
| `playwright.config.ts` | Playwright config (testDir, browsers, workers) |
| `e2e-tests/auth-modes.spec.ts` | Both auth profiles (OIDC on/off) via `setConfig` |
| `e2e-tests/live-auth-helpers.ts` | `setConfig` (config route), `seedAuth`, `mockIdp`, org selection |
| `e2e-tests/fixtures/` | Config fixture files (`config-with-auth` / `config-no-auth`) |
| `.github/workflows/playwright.yml` | CI workflow: schema · unit · e2e browser matrix |
