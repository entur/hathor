# Hathor

*Work in progress*  

Frontend for [Sobek](https://github.com/entur/sobek) — Entur's national vehicle registry (Nasjonalt Materiellregister).


↻ Deployment(s) : [dev](https://materiellregister.dev.entur.no)

💡 Sandbox/mind-maps : [entur.github.io/hathor](https://entur.github.io/hathor/)


## Tech Stack

- React 19 + TypeScript
- Vite
- Material UI v9
- GraphQL (`graphql-request`)
- OIDC authentication (`react-oidc-context`)

## Getting Started

```bash
npm install
npm run dev          # Dev server on http://localhost:5000
```

Requires a running [Sobek](https://github.com/entur/sobek) backend (default: `http://localhost:37999`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (uses dev API) |
| `npm run local` | Start dev server (uses local Sobek at `127.0.0.1:37999`) |
| `npm run build` | Type-check and build (`build/`) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier auto-format |
| `npm run e2e` | Playwright tests (mocked GraphQL) |
| `npm run e2e:local-backend` | Playwright tests against a live local Sobek |

## Releases

Every push to `main` runs the Build workflow (`.github/workflows/build.yml`): check,
unit tests, `npm version minor`, build, then a direct push of the bump commit and its
`v<version>` tag to `main`, which triggers deployment.
No ruleset bypass or additional token is required.

## Bus picture

Vehicles and vehicle types are drawn as a 3D bus by
[`@entur/iteru-3dbus`](https://github.com/entur/iteru-3dbus), part of the Vehicle registry UI
project (feature flag `BusPictures`). Hathor never models the bus itself; it hands the package a
bus input and gets back a `THREE.Group`:

1. `toBusInput` (`src/components/bus-picture/utils/standardBus.ts`) turns a record's outer dims
   (metres, from Sobek) into the package's input (millimetres). Anything GraphQL can't give yet
   (axles, doors, tyres) comes from `STANDARD_BUS`, a 12 m city bus; `applySpec` (`busSpec.ts`)
   layers optional facts on top.
2. The package's `faces(input)` draws the side maps and `mkBus(input, maps)` returns the bus as a
   `THREE.Group`.
3. Hathor places that group on a package stage: `mkStageShot` (one shared off-screen WebGL
   context) shoots the PNG on collection cards (`busShots.ts`, `BusPicture`); `mkStage` gives
   the live, orbitable canvas on form pages (`BusView`).

`three` is a peer dependency of the package and is listed in hathor's `package.json`. The
package ships no types; `src/components/bus-picture/iteru3dbus.d.ts` declares the part hathor
uses.

## Folder semantics

Hathor's `src/` mixes two organizational styles. Before adding files, know which one you're touching.

**Vertical (feature) folders:**

- `auth/` — OIDC bootstrap, ProtectedRoute, login flow, auth utilities.
- `config/` — runtime config fetch (`fetchConfig.ts`).
- `theme/` — `createThemeFromConfig`, MUI theme module augmentation (`theme-config.d.ts`).
- `data/<feature>/` — production domain folders (`vehicles/`, `vehicle-types/`, `deck-plans/`, `vehicle-imports/`). Each holds one entity's data hook, collection config + page, editor (`*Details`, `*Sections`, `*DetailsPage`) and types.
- `graphql/` — GraphQL operations grouped by feature.
- `locales/` — i18next translation files (`en/`, `nb/`).

**Horizontal (file-kind) folders:**

- `components/` — UI components grouped by sub-area (`collection/`, `form-layout/`, `header/`, `sidebar/` (the form page's `EditorFrame`), `dialogs/`, `common/`, `auth/`).
- `hooks/` — global hooks shared across features.
- `pages/` — generic infrastructure (`shell/`: the page frames) and the `Home` page. Entity pages live in `data/<feature>/`, not here.
- `utils/` — domain-neutral helpers (`iconLoaderUtils.ts`).
- `contexts/` — top-level React contexts not yet hosted in feature folders (`configContext`, `CustomizationContext`, `EditingContext`, `SessionContext`).
- `static/` — static assets.

**Where new files go:**

- New entity → `data/<feature>/`. Data hook, collection config + page, editor and types live together. Add its two routes in `App.tsx` (see CLAUDE.md, *Collection + form pages*).
- New non-entity routed page → `pages/`.
- New hook used by ≥2 features → `hooks/`. Single-feature hook → next to its caller in `data/<feature>/`.
- New `*Types.ts` file → next to its primary consumer. Feature types under `data/<feature>/`; types that pair with shared infrastructure go with that infra (e.g. `components/collection/types.ts`, `graphql/paginationTypes.ts`, `components/form-layout/types.ts`). Don't recreate `src/types/`.
- JSX → `.tsx`. No JSX → `.ts`.

Some contexts (`configContext`, `CustomizationContext`, `SessionContext`) and a few hooks haven't migrated to their feature folders yet.

## Customization

Adding an entity, theming, feature flags and custom icons are described in [CLAUDE.md](CLAUDE.md); the reasons behind them are in [FORK_DECISIONS.md](FORK_DECISIONS.md).

Known design ambiguities are tracked in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).
