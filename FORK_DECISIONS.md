# Fork decisions — Architecture Decision Records (ADR)

This file **is** the ADR log for the Hathor fork. Each section is one Architecture Decision Record capturing the **context**, **decision**, **alternatives considered**, and **consequences** of a design choice, so future contributors can understand *why* the code looks the way it does without spelunking commit history.

This is the **single home for design rationale.** `CLAUDE.md` describes *what* the patterns are (how to use ViewConfig, where state lives, etc.) and intentionally does not restate the *why* — that lives here. When adding a non-obvious design call, write a new ADR section in this file rather than expanding CLAUDE.md.

Companion to [OPEN_QUESTIONS.md](./OPEN_QUESTIONS.md): that file holds *unresolved* design ambiguities; this file holds *resolved* ones.

> **Retroactive entries.** Several decisions predate this file. Where a section is marked _(retroactive)_, the decision was made earlier and is being archived after the fact.

---

## Version bumps go through pull requests (2026-11-11)

> **Superseded 2026-11-12** — the Build workflow pushes the bump straight to `main` again (#363, `0cfc6a1`); see README *Releases*.

### Context

The Build workflow's direct push of its version-bump commit is rejected by the
ruleset protecting `main`. The original feature PR does not authorize a subsequent
automated push.

### Decision

Create or update a minor-version-bump PR instead. Explicitly dispatch the existing
Tests workflow on its branch so the required checks run despite `GITHUB_TOKEN`
event suppression. After the version change is merged, build and tag the merged
commit, then trigger deployment. Detect the version change across the push's
before/after commits so merging the bump does not open another bump PR.

### Alternatives considered

A dedicated GitHub App with a ruleset bypass would permit direct pushes, but
requires another credential and exempts those pushes from the normal checks.
Deploying before the version PR merges would decouple deployed versions from
approved commits.

### Consequences

Releases require merging the version-bump PR. Administrators must allow Actions
to create PRs, but no bypass or additional token is needed. The Tests workflow
also accepts manual dispatches.

---

## Vehicle deep-link via `?selected=` query param _(retroactive, captured 2026-05-12)_

> **Superseded 2026-11-11** by [Collection and form pages replace the list views and sidebar editor](#collection-and-form-pages-replace-the-list-views-and-sidebar-editor-2026-11-11).

### Context

The `/vehicle` route (added under GH #26 / umbrella #24) was shipped as a single-route list with a sidebar editor (`VehicleDetails`) opened only via in-row clicks. The slider state lived entirely in `EditingContext`; the URL never changed.

This blocked two things:

1. The `Vehicles` column on `/vehicle-type` (`src/data/vehicle-types/cells/VehicleListCell.tsx`) renders one chip per vehicle, but the chips were inert — there was no bookmarkable destination to navigate to.
2. Bookmarking or sharing "the slider open for vehicle X" was impossible.

Sibling routes (`/vehicle-type/:id`, `/deck-plan/:id`) use full-page `GenericDetailsPage` views, so the obvious move would be a matching `/vehicle/:id` page. We deliberately rejected that — see below.

### Decision

The slider state for `/vehicle` is driven by a query param: `/vehicle?selected=<full-NeTEx-id>` (URL-encoded). The URL is the **single source of truth**; `EditingContext.editingItem` is derived from it.

Concrete contract:

- **Route:** stays `/vehicle` (no `:id` route added).
- **Param:** `?selected=NMR%3AVehicle%3Aabc-123` (full NeTEx id, URL-encoded).
- **Resolver:** `VehicleView` runs an effect on `searchParams.selected` change. After `useVehicles().loading` flips false, it does `allData.find(v => v.id === selected)`:
  - **Found:** opens slider via `setEditingItem(...)` and pages the table to the row's index in the currently-sorted+filtered dataset (`setPage(Math.floor(idx / rowsPerPage))`). If the row is filtered out, slider opens but pagination stays put.
  - **Not found:** opens slider with a not-found body using existing translation key `vehicles.notFound`. `VehicleDetails` accepts `vehicle: VehicleRow | null`.
- **Writers:** whole-row click on `/vehicle` (wired via `vehicleViewConfig.useRowClick`) and the `/vehicle-type` chips both `navigate('/vehicle?selected=...')` (push). The `Close` button in `VehicleDetails` calls `setSearchParams({}, { replace: true })`.
- **History:** push-on-open / replace-on-close. Switching between vehicles via row click also pushes (back-button walks the chain). Closing is a dismissal, not navigation, so it doesn't pollute history.
- **Cleanup:** `VehicleView` unmount returns `setEditingItem(null)` so slider state doesn't leak across routes (`EditingProvider` is global per `src/App.tsx`).
- **Chips on `/vehicle-type`:** `<Chip component={Link} to={...} clickable size="small" variant="outlined">`, mirroring the existing VehicleType ID chip pattern at `vehicleTypeViewConfig.tsx:30-37`.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Path param `/vehicle/:id`** (matches `/vehicle-type/:id`, `/deck-plan/:id`) | Sibling routes are *full-page* details views, not deep-linked sliders. Reusing the path-param shape for a different UX would be misleading. The sibling pages also re-fetch a single resource; for vehicles there is no `/netex/vehicles/{id}` endpoint (see memory note `project_vehicle_details_route_hathor.md`), so a single-vehicle resolver doesn't exist. |
| **Hash fragment `/vehicle#…`** | Not used elsewhere in this codebase. |
| **Suffix-only id (`?selected=abc-123`, drop the `NMR:Vehicle:` prefix)** | Requires reattaching the prefix on the consumer side. Brittle if the prefix ever shifts. The `%3A`-encoded URL is not pretty but symmetric with `VehicleRow.id` — no mapping helpers needed in either producer or consumer. |
| **`EditingContext` is source of truth, URL mirrors it** | Two writers to URL+context risk getting out of sync. Back/forward navigation would need explicit `replace`/`push` choices on every mutation. Bookmarking on first load needs an extra "seed from URL" effect. Net: more code, more bug surface. |
| **Hybrid (URL drives initial deep-link only)** | Bookmark works on first load, but subsequent slider opens don't update URL → can't share "what I'm looking at right now". Half-pregnant. |
| **Auto-page-jump that resets sort+filters** | Destroys user context (especially once filter/sort state itself becomes URL-encoded). |
| **Snackbar for not-found** | No snackbar infrastructure for this pattern in the codebase yet. The slider-with-message variant is honest and free. |

### Consequences

- This URL↔state model is **local to `VehicleView`**. Other pages (`vehicle-types`, `deck-plans`) kept their direct `setEditingItem` writes at capture time. **Superseded 2026-05-22:** the per-row `EditActionCell` edit-button convention has since been retired — `vehicle-types` and `deck-plans` navigate to full-page details routes (`/vehicle-types/:id`, `/deck-plans/:id`) and make no `setEditingItem` calls. See [Retire the `EditActionCell` per-row edit-button convention](#retire-the-editactioncell-per-row-edit-button-convention-retroactive-captured-2026-05-22).
- `VehicleDetails`'s prop becomes `vehicle: VehicleRow | null`, gaining a not-found branch.
- The row-trigger affordance is generic: `GenericDataViewPage` accepts a `useRowClick` hook on `ViewConfig` that returns a `(item) => void` handler, plumbed to `DataTableRow`'s `onClick` in non-compact mode. Vehicles wires it to `navigate(vehicleSelectedHref(item.id))`; other pages can opt in for whole-row click without re-implementing the chain. Compact (mobile) mode keeps its tap-to-expand behaviour and ignores `onRowClick`.
- `useVehicles()` still single-fetches the entire list. Per memory note `project_vehicle_details_route_hathor.md`, a Sobek `/netex/vehicles/{id}` endpoint is the prerequisite for ever switching to a per-id fetch — until that exists, "deep link" still means "wait for the list, then look up".

### Out of scope

- Scroll-into-view + temporary highlight on the page-jumped row.
- Encoding sort/filter state in the URL alongside `?selected=`.
- Generalizing `?selected=` to `/vehicle-type` and `/deck-plan`.
- Refactoring sibling routes to share the deep-link slider model.

---

## Collapse unused `GenericDataEditPage` scaffold _(2026-05-15)_

### Context

Inanna's initial scaffold shipped two near-twin list-chrome pages: `src/pages/GenericDataViewPage.tsx` and `src/pages/GenericDataEditPage.tsx`. The latter exposes `addRow`/`updateRow` callbacks for an inline-cell editing mode but has never been imported anywhere in this fork's git history. Carrying it forward forced any chrome-level change to be applied twice and bled noise into bubbled-up tunables (e.g. `DETAILS_PANE_INIT_WIDTH` had to live in both files).

### Decision

Delete `src/pages/GenericDataEditPage.tsx`. If inline-cell editing is ever wanted, reintroduce it as a deliberate feature on top of `GenericDataViewPage`, not as a parallel page.

### Consequences

`GenericDataViewPage` becomes the single chrome page for list+sidebar workflows. Future layout or tunable changes (e.g. the right-side details pane introduced in the next commit) touch one file, not two.

---

## Horizontal form rows via CSS Grid + `<FieldRow>` _(2026-05-15)_

### Context

`VehicleEditForm.tsx` originally stacked 12 `<TextField>`s with floating labels — each row burned ~56px vertical and the sidebar pane scrolled. We wanted label-on-left / input-on-right to reclaim vertical space without giving up i18n-safe label widths, MUI theming, or accessibility wiring.

### Decision

Switch the form to a single CSS-Grid container with two columns (`minmax(8rem, 12rem) 1fr`) and introduce a tiny `<FieldRow id label alignTop?>` helper that uses `display: contents` so its `<InputLabel>` and `<TextField>` become direct grid items of the parent. Bubbled-up consts (`LABEL_COL_MIN`, `LABEL_COL_MAX`, `COL_GAP`, `ROW_GAP`) keep the layout tunable from one place. `size="small"` on every TextField drops row height ~56→40px. Section dividers/headers span both columns via `sx={{ gridColumn: '1 / -1' }}`.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **`<Stack direction="row">` + `<Typography>` label** | Typography isn't a `<label>` — a11y wiring is manual. Each row is its own flex container, so label widths drift across rows under i18n. |
| **MUI Grid v2 two-column** | ~2× the JSX per row (explicit `<Grid size={...}>` cells), and the Grid items don't share a single grid context across rows — same alignment drift as Stack. CSS Grid gives the cross-row alignment for free. |
| **`<FormControlLabel labelPlacement="start">`** | Designed for Switch/Radio/Checkbox; label widths still drift across rows; future readers will assume a checkbox. |

### Consequences

- `<FieldRow>` lives inline in `VehicleEditForm.tsx` for now; extract to `src/components/form/FieldRow.tsx` when a second form needs it.
- A11y is native: `<InputLabel htmlFor={id}>` paired with `<TextField id={id}>` — screen readers announce the label on focus, clicking the label focuses the input. Each field needs a stable `id`.
- Responsive fallback: `gridTemplateColumns: { xs: '1fr', sm: '...' }` collapses to single-column at the `xs` breakpoint. The sidebar pane default (~480 px on FHD) stays in 2-col; the fallback only kicks in for the mobile drawer mode.
- Dirty/error indicators have two clean placement options: the TextField's own `error`/`helperText` props (render inside the field, don't disturb grid alignment), or a third grid column for a per-row status dot.

---

## `<NetexId>` chip component for read-only NeTEx ids _(2026-05-15)_

### Context

NeTEx ids appear in multiple read-only surfaces in the vehicle details pane: the vehicle's own id at the top, and now the parent VehicleType's ref alongside its name. Rendering them as plain text strings buried the structure of the id (`CODESPACE:TYPE:VALUE`) and required ad-hoc label/version pairs at every consumer.

### Decision

Introduce `src/data/netex/NetexId.tsx` — a small chip component that:

- Parses the id via a local `partsFor(id)` helper into `{ code, type, value }`.
- Renders `code:type:`**`value`** with the VALUE segment bold (`<strong>`) so the actual identifier stands out from the structural prefix.
- Substitutes `???` for any missing or empty CODESPACE / TYPE segment so malformed ids stay legible. The rightmost segment is always treated as VALUE (e.g. `abc-123` → `???:???:abc-123`); colons inside VALUE are preserved.
- Surfaces an optional `version` as a nested small filled chip inside the outer outlined chip, labelled `vN`. Absent version → no nested chip.
- Uses a monospace font family on both chips for ID-shaped legibility.

### Consequences

- `VehicleDetails` no longer carries a separate ID + Version `ContextRow` pair; one chip conveys both.
- The "Vehicle Type" read-only row now shows the parent name *and* a `<NetexId>` chip of `parentVehicleTypeId`, so users see the canonical NeTEx ref without an extra labelled row. The duplicate `TransportTypeRef` edit field was removed from `VehicleEditForm`.
- Reusable across other NeTEx-id surfaces (e.g. deck-plan refs, transport-type chips) when those views need the same treatment.

---

## Composite `EditorRail` for sidebar-edge controls _(2026-05-16)_

> **Superseded 2026-11-11** by [Collection and form pages replace the list views and sidebar editor](#collection-and-form-pages-replace-the-list-views-and-sidebar-editor-2026-11-11).

### Context

`VehicleDetails` originally carried four scattered controls for managing the slider: an in-header `View/Edit` chip, an in-form `Save` button, an in-form `Close` button, and — on the page chrome — a separate `ToggleButton` (the `<` chevron used to expand a collapsed sidebar). Each was its own component, each had its own placement, and the relationships between them ("Save closes; Close discards when dirty; toggling out of Edit doesn't discard") were implicit and easy to misread. Adding a NeTEx-id chip + horizontal field grid (see [Horizontal form rows](#horizontal-form-rows-via-css-grid--fieldrow-2026-05-15)) made the header cramped and the trailing button row felt detached from the content above it.

### Decision

Introduce `src/components/sidebar/EditorRail.tsx` — a vertical, segmented rail anchored at the sidebar's content-facing edge that consolidates the slider's control surface into one place.

Concrete contract:

- **Position**: `position: fixed`, anchored via `--sidebar-width` and `--app-header-height` CSS variables set by `GenericDataViewPage` (so the chrome owns the geometry; the rail is layout-agnostic to its host).
- **Segments by mode**:
  - **View:** collapse `«`, edit-pen `✏`.
  - **Edit:** collapse `«`, cancel `⊗`, save `💾`.
- **Color highlights**: pen is always `primary.main` (the only call-to-action in view mode); cancel and save fill `primary.main` when `isDirty`, neutral otherwise. Icons fill — no background swatches. Save also stays disabled (gray) when `!isDirty || saving`.
- **Discard flow**: collapse-or-cancel while dirty opens a single reusable confirm dialog (Cancel / Discard / Save). Internal state tracks `confirming: 'collapse' | 'cancel' | null` so Discard knows whether to revert-and-go-to-view (cancel) or close the pane (collapse).
- **Side awareness**: a `side?: 'left' | 'right'` prop drives chevron direction, border-radius, and shadow casting. Box-shadow is directional — for `side='right'` the rail casts only leftward and downward (into the content area), never onto the sidebar surface, so the rail reads as part of the details panel rather than a floating chip.

Two enabling chrome changes shipped alongside the rail:

- **`Sidebar.tsx` z-index 20 → 30.** The sidebar Box and the resizer Box were both at `zIndex: 20` since Inanna's initial scaffold. Equal z-indices made the DOM-later resizer paint atop the sidebar's stacking context — which now contains the position:fixed rail at `theme.zIndex.fab`. Bumping the sidebar one tier lifts its whole stacking context (rail included) above the resizer. Latent bug, exposed by the rail.
- **Inner-edge divider line removed.** `Sidebar.tsx` previously rendered `1px solid theme.palette.divider` on the content-facing edge. With the rail flush against that edge, the 1 px gray seam ran straight through the rail's right side, breaking the "rail is part of details" illusion. Removed — the rail's paper bg now flows seamlessly into the sidebar's.

`ToggleButton.tsx` is deleted. With selection-driven slider state already in place (row click → `editingItem` → chrome's effect at `GenericDataViewPage.tsx:118` calls `toggleSidebar()`), the manual expand affordance is redundant. The rail handles close-while-open; selection handles open-when-closed.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Single FAB-style action button** (one icon, opens a popover with Save / Cancel / View toggle) | Two-click for the primary action (save). Discoverability worse — users have to open the popover to learn what's available. Loses the "icons reflect mode" affordance. |
| **Keep `ToggleButton` + add the rail** (two collapse mechanisms) | Redundant: selection always opens the sidebar, so the manual chevron is never the only path. Adding the rail's `«` alongside ToggleButton's `<` doubled the surface area for the same job. |
| **Render rail via `React.createPortal` to `<body>`** (bypass the sidebar's stacking context entirely) | Loses CSS variable inheritance — `--sidebar-width` lives on the chrome Box and propagates by DOM ancestry. Portaling to body forces either prop-drilling or a Context provider just for layout values. The z-index bump on the existing parent is cheaper. |
| **MUI `theme.shadows[3]` symmetric shadow** | Bleeds shadow onto the sidebar's paper surface, making the rail look like a detached floating chip rather than an extension of the details panel. Directional shadow fixes this. |
| **Eye icon for the view-mode toggle** (shipped in the rail's first iteration) | `View` doesn't imply `discard`, but switching from edit-mode → view-mode while dirty would orphan unsaved edits with no visible warning. Replaced by an explicit cancel (`⊗`) that reverts the form via `hydrateFromRow(vehicle)` and confirms when dirty. |
| **Per-feature inline trio (status quo)** | The original layout. The trio took permanent space in the form, fought the new horizontal field grid for header room, and forced every feature using the slider to re-implement the same close/save/discard wiring. |

### Consequences

- Sidebar collapse/expand is now **selection-driven across all pages**. The empty sidebar is unreachable — there is no manual "toggle sidebar" affordance once `ToggleButton` is gone. This is fine for current consumers (every page opens the sidebar via row click), but a future feature that needs a hand-toggled empty sidebar will need to bring its own affordance.
- The discard dialog lives **inside the rail** rather than the host feature. `VehicleDetails` no longer renders any Dialog — it just supplies `onCollapse`, `onEnterEdit`, `onCancelEdit`, `onSave`, `isDirty`, `saving`, and `mode`.
- `EditorRail` is presently consumed only by `VehicleDetails`. Other data views (`vehicle-types`, `deck-plans`) keep their existing `WorkAreaContent`-style trio. Lifting the rail to other consumers is a deliberate follow-up — see below.
- `theme.zIndex.fab` (1050) is the rail's z-index. Modals/dialogs at z-1300+ still paint above it, so the discard dialog renders correctly even though it's rendered from inside the rail.
- The directional shadow is hand-rolled (`'-3px 3px 6px ... , -1px 1px 2px ...'`); if MUI ever ships a directional `theme.shadows` API, swap to that.

### Out of scope

- Per-segment keyboard shortcuts (e.g. `Esc` → collapse, `Cmd+S` → save).
- Adapting `vehicle-types` and `deck-plans` to render `EditorRail` instead of their current trios.
- Showing a drag-handle hint inside the rail to compensate for the resizer being hidden behind the rail in their vertical overlap.
- Animating segment additions/removals when mode flips between view and edit.

---

## Split `src/data/vehicles/` into `projection/` + `xml/` _(2026-05-16)_

### Context

When Sobek's dedicated `vehicles(...)` GraphQL query landed (entur/sobek#123) and Hathor cut over from the `fetchVehicleTypes` flatten (issue #72), two genuinely different shapes of a "vehicle" coexisted in the same directory:

- **GQL read shape** — camelCase, joined `transportType` sub-object, optional nullable fields, consumed by the list view (sort, filter, cells, URL effects).
- **NeTEx write shape** — PascalCase, `Ref<'TransportType'>` foreign keys, generated by netex-ts-gen, consumed by the XML import path (`buildVehiclePairXml`, `Vehicle-mapping`, `parseVehicleImportResponse`).

The flat `src/data/vehicles/` mixed both, and the local types file was misleadingly named `vehicleTypes.ts` — readable as "VehicleType the entity" rather than "types local to the vehicles/ feature, plural". A new contributor opening the directory had no way to tell at a glance which file served which role.

### Decision

Carve `src/data/vehicles/` into role-aligned subdirs:

- **`projection/`** — GQL-read side: row type, fetcher + test, data hook, sort, view config, URL effect, cells.
- **`xml/`** — NeTEx-write side: generated types (`Vehicle.ts`, `VehicleModel.ts`), mapping helpers (`*-mapping.ts`), builder (`buildVehiclePairXml.ts`), parser, save hook.
- **root** — bridges + page entry + generic UI: `VehicleView` (page), `VehicleDetails` / `VehicleEditForm` / `vehicleFormDefaults` / `NewVehicleFab` (form bridges that consume both shapes), `useDirtyFormBlock` + `SaveErrorSnackbar` (pure utilities with no NeTEx coupling).

Companion rename in the same commit: `vehicleTypes.ts` → `projection/vehicleGqlShaped.ts`, and the row interface `VehicleRow` → `VehicleGQLShaped`. The new type name is honest about origin (GQL projection) and distinct from the NeTEx-shaped `Vehicle` in `xml/`. ESLint config's netex-ts-gen exemption paths follow the moves.

### Usage rule

**Projection types are read-side only.** `VehicleGQLShaped` (and any future sibling in `projection/`) exists to power **search, list, filter, sort, and other page-level view affordances**. It is a deliberately lossy GQL camelCase projection — joined display fields like `transportType.name` ride along, but most of the NeTEx body is absent by design.

**Detail / edit / post workflows must use the NeTEx shape.** Anything that hydrates a sidebar form, mutates Vehicle/VehicleModel state, or POSTs to `/import` round-trips through `xml/Vehicle.ts` + `xml/VehicleModel.ts` (the netex-ts-gen output). Concretely:

- The form's value type is `VehicleEditFormValue = { vehicle: Vehicle; model: VehicleModel }` — NeTEx types, not projection types.
- The form is hydrated from `useVehicle(id)` → fetched NeTEx XML → parsed via `xml/Vehicle-parser`. **Never** from the GQL row's projection.
- Save goes the other way: form → `xml/Vehicle-mapping` → `buildPublicationDeliveryXml` → `/import`. **Never** a GQL mutation off the projection shape.

This boundary is what makes the round-trip honest. A projection row carries display-flattened data the import path doesn't recognise and is missing fields the import path requires; using it as a write source loses information silently.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep flat, just rename the types file** | Fixes the worst confusion (the `vehicleTypes.ts` collision) but leaves the read/write boundary buried. The next contributor still has to read every file to know which is which. |
| **Drop `VehicleGQLShaped` entirely; use the NeTEx `Vehicle` type as the row type** | Considered explicitly during the planning grill. The NeTEx type has `TransportTypeRef: Ref<'TransportType'>` (a bare string FK), which throws away the joined display data (`name`, `transportMode`) the chip filter and list cells need on the row directly. The whole point of the new `vehicles(...)` query is that the join is server-side; recovering it client-side defeats the cutover. Two shapes serving two roles is honest. |
| **Compose: `VehicleRow = Pick<Vehicle, ...> & { transportType?: ... }`** | Forces the GQL projection in `fetchVehicles.ts` to rename camelCase → PascalCase (eight extra lines), and the `$version: string` (NeTEx) vs `transportType.version: number` (GQL) collides consistency-wise. Pure cost, no clarity gain. |
| **Three subdirs (`projection/`, `xml/`, `bridge/` or `ui/`)** | The bridge files are six in total — small enough to fit at root. A third subdir name (`form/`? `ui/`? `details/`?) is hard to choose without forcing the question now, and phase-2 save work on #69 will probably re-cluster these files anyway. Defer the third bucket until there's evidence one is needed. |
| **Carve later, in a follow-up PR after the GQL cutover** | Considered as the conservative option. Rejected because the type-rename was already in scope (`VehicleRow` → `VehicleGQLShaped`), every file that imports the types was already changing, and `git mv` rename-detection makes the diff cheap. Doing the split second would re-touch the same import paths for zero added review signal. |

### Consequences

- The `projection/` ↔ `xml/` boundary is enforced by directory layout, not lint rules. A bridge file at root may import from either subdir; a `projection/` file should not import from `xml/` and vice versa. Today this holds by inspection; if drift becomes a concern, an ESLint `no-restricted-imports` rule can codify it.
- The `vehicleGqlShaped.ts` filename advertises the shape's *origin* (GQL camelCase projection) rather than its *role* (display row). When the row carries more than the GQL alone supplies (e.g. derived/computed fields, columns from a second query), the name could grow misleading again. Rename then.
- `Vehicle.ts` and `VehicleModel.ts` are the **XML truth**, not "the truth". The list view's truth lives in `projection/vehicleGqlShaped.ts`. Documenting this in their adjacent files (rather than only in this DR) is worth doing the next time those files are touched.
- The split exposes a latent question about the bridge files — `VehicleDetails`, `VehicleEditForm`, `vehicleFormDefaults` straddle both worlds by design. Phase-2 form work (#69) is the right moment to decide whether they earn their own subdir or stay at root.

### Out of scope

- An ESLint rule enforcing the cross-subdir import direction.
- Moving the bridge files into a third bucket.
- Carving any other data feature (`vehicle-types/`, `deck-plans/`) the same way — they don't yet have a write-side worth separating.

---

## Retire the `EditActionCell` per-row edit-button convention _(retroactive, captured 2026-05-22)_

### Context

Inanna's scaffold shipped a single convention for "edit a row": every data table carried an `actions` column whose cell was an `EditActionCell` — a pencil `IconButton` that called `setEditingItem({ id, EditorComponent })`, opening a standalone editor component in the sidebar slot (`EditingContext` → `SidebarContent.tsx:7-8` renders `EditorComponent` with `itemId`). The old `DEV_GUIDE.md` "Adding a New Data Table Page" tutorial taught it as Step 3 (write a `<Feature>Editor.tsx` taking only `itemId`) + Step 4 (write a `cells/EditActionCell.tsx` wiring the row to it).

Over the vehicle-feature work this convention was abandoned page by page, but never as a recorded decision. The fallout: `src/data/vehicle-types/cells/EditActionCell.tsx` and `src/data/vehicle-types/VehicleTypeEditor.tsx` sat as dead, unimported code, and the [`?selected=` ADR](#vehicle-deep-link-via-selected-query-param-retroactive-captured-2026-05-12)'s Consequences still asserted `vehicle-types`/`deck-plans` do direct `setEditingItem` writes — no longer true.

### Decision

The per-row `EditActionCell` → standalone `itemId`-editor convention is retired. A row's "open the editor" affordance is no longer one uniform cell type; each page picks the affordance matching its detail UX:

- **`/vehicle-types`** — the **ID column** renders `<Chip component={Link} to={/vehicle-types/:id}>` (`vehicleTypeViewConfig.tsx:24-39`). Navigates to the full-page `VehicleTypeDetails` route.
- **`/deck-plans`** — a dedicated **`edit` column** renders `<Button variant="text">Edit</Button>` whose `onClick` does `navigate('/deck-plans/:id')` (`deckPlanViewConfig.ts:33-44`). Navigates to the full-page `DeckPlanDetailsView` route.
- **`/vehicles`** — **whole-row click** via `vehicleViewConfig.useRowClick` (`vehicleViewConfig.tsx:82`) → `navigate('/vehicles?selected=<id>')`. The param is reconciled into `EditingContext` by `useVehicleUrlSelection.tsx:75-77`, opening `VehicleDetails` in the sidebar slider — see the [`?selected=` ADR](#vehicle-deep-link-via-selected-query-param-retroactive-captured-2026-05-12).

`EditActionCell.tsx` and `VehicleTypeEditor.tsx` are deleted as dead code (branch `cleanup/unused-removal`).

`EditingContext` itself is **not** retired. It still backs the `/vehicles` slider — but its sole writer is now `useVehicleUrlSelection`, and the editor it commits is an inline closure `() => <VehicleDetails vehicle={row} onSaved={refetch} />`, not a standalone `itemId`-only component. The gap between that closure and the `EditorComponent: ComponentType<{ itemId: string }>` contract (`EditingContext.tsx:12`) is the live design question tracked in `OPEN_QUESTIONS.md`.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep `EditActionCell` as the one uniform convention** | A pencil-button-to-sidebar works for a quick inline edit, but `vehicle-types` and `deck-plans` grew full-page details routes (`/vehicle-types/:id`, `/deck-plans/:id`) holding more than a slider can. Layering a pencil button onto a route the page already owns is two affordances for one job. |
| **Make every page use whole-row click** | Fits `/vehicles` (slider, no route). For a page with a full details *route*, an explicit chip/button keeps the row's other interactions (text selection, the ID chip's own link target) unambiguous. Left per-page. |
| **One details affordance shared by all three pages** | Would mean either dragging `/vehicles` onto a `/vehicles/:id` route (rejected in the `?selected=` ADR — no per-id endpoint) or dropping the deep-link slider. Not worth re-litigating a settled decision for cell-level uniformity. |
| **Silently delete the dead files, no ADR** | The convention drop is exactly the non-obvious call this log exists for. Without it, a contributor reading the old tutorial pattern — or the stale `?selected=` consequence — has no signal it was deliberate. |

### Consequences

- `EditActionCell.tsx` and `VehicleTypeEditor.tsx` are removed; `cells/` under `vehicle-types/` keeps only `VehicleListCell.tsx`.
- The `DEV_GUIDE.md` tutorial that taught the editor-component + `EditActionCell` steps is gone.
- **In-cell affordances are inconsistent by page:** `vehicle-types` puts a `<Link>` on the *ID* chip, `deck-plans` adds a separate *Edit* button column. Same destination shape (a `/<entity>/:id` route), two cell idioms. Converging them is a deliberate follow-up, not done here.
- The [`?selected=` ADR](#vehicle-deep-link-via-selected-query-param-retroactive-captured-2026-05-12)'s line-56 Consequences bullet is corrected to mark this supersession.
- `OPEN_QUESTIONS.md`'s entry that cited `EditActionCell.tsx:19` as the `{ id, EditorComponent }` contract exemplar has been reworded to drop the dead-file reference and describe the convention in the past tense; its underlying question — who owns slider selection — remains open.

### Out of scope

- Converging the `vehicle-types` ID-chip link and the `deck-plans` Edit-button column into one shared in-cell "go to details" affordance.
- Resolving the `EditorComponent` closure-vs-`itemId` contract mismatch for `/vehicles` (tracked in `OPEN_QUESTIONS.md`).

---

## Relocate Autosys import UI into `data/vehicle-imports/components/` _(2026-05-22)_

> **Superseded in part (2026-10-07)** by _"Home is the sole Autosys import launcher; `importAction` slot removed"_ at the end of this file. The placement stands — `data/vehicle-imports/` still owns its UI. What changed: `VehicleTypeView` no longer imports the launcher (the last Consequences bullet below), and the feature's root-level data-layer files + `__tests__/` are now segmented into `api/` · `types/` · `utils/`.

### Context

`README.md`'s "Where new files go" rule splits `src/` into vertical feature folders
(`data/<feature>/`, entity-specific) and horizontal file-kind folders (`components/`,
generic/shared UI). An audit of `src/components/` on branch `cleanup/unused-removal`
found one folder that sat on the wrong side of that line:

- `components/external-inputs/autosys/` held the entire UI for the **vehicle-imports**
  feature — a `MultiImport` stepper plus four step sub-components, and a dead
  `SingleImport` workflow. Every file imported from `data/vehicle-imports/`, which
  itself contained only the data/service layer (fetchers, parsers, assemblers, and
  `__tests__/`) — a feature whose code lived in two places, split by file-kind rather
  than feature.
- `components/dialogs/AutosysImportFloatingMenu.tsx` — the FAB that launches the
  `MultiImport` dialog — sat in the *generic* `dialogs/` sub-area despite being
  import-specific and consumed by exactly one page (`VehicleTypeView`).

`external-inputs/` was the only `components/` sub-area dedicated to a single feature's
UI; the rest (`data/`, `search/`, `header/`, `sidebar/`, `dialogs/`, `common/`, `auth/`)
are genuinely cross-feature.

### Decision

Move the `MultiImport` stepper (5 files) and the launcher FAB into a new
`src/data/vehicle-imports/components/` subdir, so the feature owns its UI alongside its
data layer. Delete the dead `SingleImport`/`SingleImportQuery`/`SingleImportConfirm`
trio — `SingleImport` was deactivated (it posts raw Autosys XML without injecting
`OperationalNumber`) and had no importers. Drop `external-inputs/` from the
`components/` sub-area list in `README.md`.

The UI lands in a `components/` *subdir* of the feature folder rather than at the
feature root: `data/vehicle-imports/` already carried 9 data-layer files plus
`__tests__/`, and a `components/` subdir keeps UI separate from service code. This is
the bulletproof-react feature-folder convention (an explicit `components/` dir for
feature-scoped components) and reads consistently with the existing `cells/` subdir
under `vehicle-types/`.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep `external-inputs/` as a `components/` sub-area** | It only ever held one feature's UI. The README rule sends entity-specific files to `data/<feature>/`; honouring it removes a sub-area that never generalised. |
| **Move the UI flat to the `data/vehicle-imports/` root** | Would interleave 6 UI files with 9 data-layer files + `__tests__/` in one directory, with no signal which serves which role — the same readability problem the `vehicles/` `projection/`+`xml/` split solved. |
| **Name the subdir `ui/` instead of `components/`** | `components/` is the bulletproof-react convention and reads as the natural sibling of the existing `cells/` subdir. `ui/` invents a third term for "feature-scoped components". |
| **Keep the FAB in `components/dialogs/`, move only the stepper** | Splits one feature's UI across two trees again. The FAB is the import flow's entry point and contains zero vehicle-type logic — it belongs with the flow it launches. |
| **Delete only the dead files, leave the rest** | Addresses the `cleanup/unused-removal` branch theme but leaves the larger misfile (a feature's UI in a horizontal folder) in place. |

### Consequences

- `data/vehicle-imports/` now owns its UI; the feature is no longer split across
  `data/` and `components/`.
- `components/` no longer has an `external-inputs/` sub-area — every remaining sub-area
  is cross-feature.
- Introduces a third within-feature subdir idiom — `components/` — alongside
  `vehicles/`'s `projection/`+`xml/` and `vehicle-types/`'s `cells/`. A feature folder
  may now hold a `components/` subdir for its feature-scoped UI.
- `VehicleTypeView` imports the FAB from `../vehicle-imports/components/` — a deliberate
  cross-feature import: the vehicle-types page hosts the launcher for an import flow
  that produces vehicle types.

### Out of scope

- `components/Menu.tsx`, which sits loose at the `components/` root rather than in a
  sub-area — left as-is.
- Renaming `AutosysImportFloatingMenu.tsx` or the `MultiImport*` files.
- Carving any other `components/` sub-area; the rest is genuinely generic.

---

## Transport-mode icon strategy: inline SVG sprite over file-per-icon _(2026-05-26)_

> **Superseded in part (2026-06-04)** by _"TransportMode carries Sobek's UPPER_CASE enum; UNKNOWN de-specialized"_ at the end of this file. The sprite-over-file-per-icon decision stands. What changed: the `var(--tm-${mode}, var(--tm-unknown))` colour fallback and the "any mode not in the sprite → `#tm-unknown`" symbol fallback are replaced by a dedicated `tm-fallback` glyph; `UNKNOWN` and `OTHER` become ordinary modes with no special branch; mode ids are UPPER_CASE; all hand-curated subsets are removed (chips are data-driven, icons resolve by identity) — the only mode list is the 21-member schema enum.

### Context

VehicleType list (#23) and Vehicle list (#24, partially shipped via #26) both need
to render a `TransportMode` cell. Two infrastructures were on the table:

1. Hathor's existing two-tier icon resolver (`src/utils/iconLoaderUtils.ts`), which
   serves menu/settings/home icons from `defaultIcons/` with optional
   `customIcons/` override.
2. The inline SVG sprite developed in `concept-sandbox/claude-design.html` on the
   `ui-sandboxing` branch, with `<symbol id="tm-…">` defs and per-mode
   `--tm-<mode>` CSS color tokens.

The 2026-05-11 brainstorming on #23 picked option 1. That decision was never
codified here; it lived only in the issue body. As of 2026-05-26, with the sprite
POC visually settled and the per-mode color dimension confirmed as a UX
requirement, we are landing the sprite choice formally and recording
file-per-icon as the considered alternative.

### Decision

Transport-mode icons render via a single inline SVG sprite, mounted once at app
root. The sprite is the **only** rendering primitive for transport-mode icons;
they do not go through `getIconUrl()`.

Concrete contract:

- `src/components/icons/TransportModeSprite.tsx` mounts a hidden
  `<svg style="display:none"><defs><symbol id="tm-…"></defs></svg>` block at app
  root.
- `src/components/icons/TransportModeIcon.tsx` is the rendering primitive:
  `<svg><use href={`#tm-${mode}`}/></svg>` with
  `color: var(--tm-${mode}, var(--tm-unknown))`. Symbol-level fallback maps any
  mode not in the sprite to `#tm-unknown`. The component exposes a single
  optional prop `iconPosition: 'left' | 'right'` that, when set, renders the
  localized label inline.
- Per-mode color tokens (`--tm-bus`, `--tm-tram`, …) live in
  `src/theme/transportModeTokens.css`, imported once. Future move into the
  theme JSON loader is out of scope.
- Norway-specific glyph variants (T-banen, etc.) are modelled as alternate
  symbol ids (`tm-metro-nb`), toggled in the same component by the existing
  `useCustomFeatures` flag. They are NOT served via `customIcons/`.
- `iconLoaderUtils.ts` and the `defaultIcons/` + `customIcons/` two-tier remain
  untouched and continue to serve every other icon class (menu, settings, home,
  etc.).

### Alternatives considered

| Option | Why rejected |
|---|---|
| **File-per-icon via `getIconUrl`** (the original 2026-05-11 pick) | Forces hand-tinted SVGs for the 15 NeTEx modes (no `currentColor` route), 15× the asset work for the same visual result. The `customIcons/` two-tier was attractive as a Norway-variant mechanism, but alternate `<symbol>` ids do the same job without runtime FS access. |
| **MUI `<DirectionsBus />` etc. inline** | Bypasses the asset pipeline entirely but loses fine control over visual weight and per-mode color tokens. Couples the cell shape to MUI's icon-naming taxonomy. |
| **Lift sprite AND keep `customIcons/<mode>.svg` override** | Double mechanism. The cell would need to choose between sprite and resolver per mode, doubling surface area for no current consumer. YAGNI. |

### Consequences

- `iconLoaderUtils.ts` is untouched: transport modes sit outside the
  file-per-icon resolver.
- Adding a new transport-mode glyph is a single PR that adds a `<symbol>` block
  to `TransportModeSprite.tsx` plus a `--tm-<mode>` token. No file drop into
  `defaultIcons/`, no resolver change.
- The `concept-sandbox/claude-design.html` POC is now the canonical source for
  the lifted symbol shapes. The sandbox itself is unchanged; only its sprite
  block is mirrored into `src/components/icons/`. `concept-sandbox/README.md`
  cross-links the two sides.
- Future filter chips (#24) reuse `TransportModeIcon` directly, so the icon
  dimension on `/vehicles` can be added later without changing the cell layer.

### Out of scope

- Theme integration of `--tm-*`.
- Norway-variant `<symbol>` blocks.
- Reuse on the existing `/vehicles` `TransportModeChip` cell.

---

## Drop `projection/` + `xml/` subdirs; adopt bulletproof-react segmentation _(2026-05-28)_

### Context

The 2026-05-16 split carved `src/data/vehicles/` into role-aligned subdirs (`projection/` for the GQL-read side, `xml/` for the NeTEx-write side). The read/write boundary it captured is real, but as a *naming convention for every feature* it's an ad-hoc one — and the project has since converged on bulletproof-react's per-feature segmentation as the house style.

### Decision

Every `src/data/<feature>/` follows bulletproof-react's sub-areas:

```
src/data/<feature>/
  api/         — fetchers, mutations, GQL/REST adapters, NeTEx XML builders/parsers
  assets/      — images/icons local to the feature
  components/  — feature-only React components
  hooks/       — feature-only hooks
  stores/      — feature-only state (context/reducer)
  types/       — feature-local types (incl. generated NeTEx + GQL projections)
  utils/       — feature-only helpers
```

Omit any sub-area that's empty. The read/write semantics that motivated `projection/` and `xml/` are preserved by file/type naming (`*GqlShaped`, `Vehicle.ts` for NeTEx) and by JSDoc on the relevant `types/` files — not by directory name.

### Supersedes

- _Split `src/data/vehicles/` into `projection/` + `xml/`_ (2026-05-16). `projection/` collapses into `api/` + `types/`; `xml/` collapses into `api/` + `types/`.

### Consequences

- `vehicles/projection/*` → `vehicles/api/` (fetcher, hook) + `vehicles/types/` (`vehicleGqlShaped.ts`).
- `vehicles/xml/*` → `vehicles/api/` (builder, save hook, parser) + `vehicles/types/` (generated `Vehicle.ts`, `VehicleModel.ts`, `*-mapping.ts`).
- Bridge components at `vehicles/` root (`VehicleDetails`, `VehicleEditForm`, cells, etc.) move into `vehicles/components/`.
- Cross-feature UI keeps living under `src/components/` (e.g. `src/components/FormLayout.tsx`) — bulletproof-react's segmentation is per-feature, not global.
- Migration is incremental: rename when a feature is being touched anyway. No big-bang move; the ESLint netex-ts-gen exemption paths update with each carve.

### Out of scope

- An ESLint `no-restricted-imports` rule enforcing direction of cross-area imports inside a feature.
- Renaming the existing `vehicle-types/`, `deck-plans/`, `vehicle-imports/` features pre-emptively — they get reshaped the next time they're touched.

---

## Replace right-anchored Menu Drawer with persistent left Nav Rail _(2026-05-29)_

_Desktop superseded by "Side navigation is Linje's SideNavigation, always open on desktop" (2026-11-24)._

### Context

Inanna's stock `Menu.tsx` was a right-anchored persistent Drawer that rendered its own primary-colored Toolbar (logo + chevron close) covering the AppBar's rightmost ~280px. Two visible flaws on desktop: the brand appeared twice (`HeaderBranding` at top-left, Drawer Toolbar at top-right), and the Drawer's own Toolbar visually clashed with the AppBar instead of sitting beneath it. On mobile the Drawer went full-width, masking the AppBar entirely.

GH #65's original addendum proposed flipping the Drawer to the left and relocating the hamburger to the AppBar start. That solved anchor consistency but left the underlying logo-dup and AppBar-overlap pain untouched.

### Decision

Replace the Drawer entirely with a Material 3 Navigation Rail (MUI Mini-Variant Drawer pattern):

- **Desktop:** persistent rail at `top: 64px, left: 0, bottom: 0`. Width toggles between `RAIL_COLLAPSED_W = 64` (icons only) and `RAIL_EXPANDED_W = 280` (icons + labels). In-rail top-slot toggle using the same `getIconUrl('menu')` custom-icon-set asset as the rest of the chrome (no icon-flip on state). Active route highlighted via MUI native `<ListItemButton selected>`. Collapsed-state disambiguation via `<Tooltip placement="right">` with empty-title-disables idiom.
- **Mobile:** temporary Drawer anchored left, 280px wide (`MOBILE_DRAWER_W`), no internal Toolbar header. AppBar stays visible above the drawer, so `HeaderBranding` is the sole brand surface.
- **State:** new `NavRailContext` exposes `{ expanded, toggle }`. Persisted to `localStorage` under `hathor:navRailExpanded`, default collapsed.
- **Reflow contract:** `--nav-rail-width` CSS var set on `.app-root` via a small `AppShell` helper that reads the context (gates to `0` on mobile so the content area carries no phantom gutter under the temporary drawer). Consumed by `.app-content` via `margin-left` + `0.2s` ease transition. Mirrors `GenericDataViewPage`'s `--sidebar-width` / `--app-header-height` pattern so the codebase has one consistent CSS-var reflow contract.
- **`HeaderActions` threading collapse is partial:** `onMenuIconClick` prop kept, but the trailing menu IconButton is wrapped in `{isMobile && …}`. Desktop has no AppBar trigger — the rail's in-rail toggle is the only entry point. Mobile keeps the IconButton as the drawer opener. (Full threading collapse — moving the trigger into `Header.tsx` itself — was rejected to keep file touch lower.)
- **Menu items get distinct icons:** `product` (Vehicle Types), `train` (Vehicles), `map` (Deck Plans) — disambiguation is the point of an icon rail; the previous all-`'data'` keys defeated it.

### Alternatives considered

| Option | Why rejected |
|---|---|
| #65 addendum's "flip Drawer to left + move hamburger to AppBar start" | Cheaper diff (~30 lines) but preserved both the logo-duplication and the AppBar/Drawer-Toolbar collision. |
| **Bottom navigation on mobile** (MUI `<BottomNavigation>`) | Familiar mobile pattern but introduces a divergent mental model from the desktop rail. Rejected for consistency. |
| **Always-visible 64px rail on mobile** | Mobile real estate is too tight; the rail would steal a constant 18% of a 360px phone viewport. |
| **Full-height rail with AppBar shifted right (L2)** | Visually stronger but cascades into logo-position-on-toggle shifts and a more invasive AppBar rewrite. The L1 (AppBar full-width on top, rail below) trade-off keeps `HeaderBranding` immovable. |
| **MUI `<Slide>` for the rail, drop `useResizableSidebar`** (per #65 main body) | The 200ms width transition gives the same UX as Slide; the resize handle didn't exist for the Drawer either way; nothing was lost by skipping. |
| **In-rail logo, drop `HeaderBranding`** | The rail's first slot is the toggle (per M3); pushing the logo down a slot would orphan it visually and require more AppBar surgery. |

### Consequences

- New `src/contexts/NavRailContext.tsx` (provider + hook + exported width consts). Parallels the existing one-context-per-concern pattern (`EditingContext`, `SearchContext`, `ConfigContext`).
- `Menu.tsx` keeps its filename (kept for `git blame` continuity) but is fully rewritten; the surviving `git mv`-free rewrite shows in diff as full file replacement, which is honest about the scope of the change.
- `Header.tsx` shrinks: local `drawerOpen` state gone, `useNavRail()` provides the toggle.
- Every page reflows. `.app-content` gains a transitioning `margin-left`. Pages that previously assumed full-viewport width no longer have it; none do today, but new full-bleed views must apply `margin-left: 0` explicitly to escape.
- Nav state persisted across reloads under `localStorage` key `hathor:navRailExpanded`. Recognize during any future localStorage-clearing migration.
- One e2e smoke test added in `e2e-tests/auth-modes.spec.ts`: clears the localStorage key, asserts rail visible, toggles via `aria-expanded` round-trip. Width assertions skipped because Playwright timing during 200ms transitions is flaky — `aria-expanded` is the stable signal.
- Closes hathor#65; supersedes that issue's addendum (which proposed the simpler Drawer-flip approach).

---

## TransportMode carries Sobek's UPPER_CASE enum; UNKNOWN de-specialized _(2026-06-04)_

Supersedes part of _"Transport-mode icon strategy"_ (2026-05-26) — the fallback/colour contract and the synthetic `'unknown'` member. The sprite-rendering decision itself is unchanged.

### Context

Hathor canonicalized transport modes to a **camelCase** vocabulary and ran a tolerant normalization engine (`toTransportMode` → `normalizeKey` + `NORMALIZED_TO_CANONICAL`) to fold every backend casing variant onto it. That engine existed only because hathor once ingested two representations — NeTEx XML (camelCase) and the GraphQL enum (UPPER_CASE). Today every vehicle / vehicle-type field arrives via GraphQL typed as the `TransportMode` enum, so the casing-fold is dead weight — and it masked a fixture bug (Playwright fixtures carried `"bus"`, not the real wire value `"BUS"`). Raised by Gunnar on PR #114 (`fetchVehicleTypes.ts`): _"Why not just go UPPER CASE?"_

Confirmed against the Sobek source: the backend (`AllPublicTransportModesEnumeration`, from netex-java-model) treats all 21 enum members uniformly — no curation, no validation, no defaulting; `transportMode` is nullable and passed through verbatim. The "13 real modes" is therefore a **hathor presentation choice only**, not a backend contract.

### Decision

- **The GraphQL enum's UPPER_CASE string values are hathor's canonical `TransportMode`** — a string-literal union of all 21 members. The model field stores exactly what Sobek sends; projection is `transportMode: vt.transportMode ?? 'UNKNOWN'` (null coalesced — Sobek does not default, so null genuinely arrives). The casing-normalization layer is deleted.
- **Both directions collapse to passthrough.** The casing-fold was bidirectional on PR #114: read used `canonTransportMode(toTransportMode(…))`, write used `toSobekTransportMode(…)` in `serializeVehicleType`. With the model holding the Sobek enum verbatim, the read projection is a passthrough and `toSobekTransportMode` becomes identity — deleted. The `?? vt.transportMode` raw-value fallback added on PR #114 to round-trip undrawn modes (FERRY, INTERCITY_RAIL) is also obsolete: the raw value *is* the canonical value.
- **`UNKNOWN` is an ordinary mode, not a special case.** It owns the `tm-unknown` glyph + `--tm-unknown` token, matched only by itself — like `BUS` matches `tm-bus`. No sort branch, no universal-fallback role, no "omitted from filters" carve-out.
- **No curated subset anywhere — icon resolution is identity.** Every one of the 21 enum members has a `<symbol id="tm-MODE">`; the ones without bespoke art are one-line aliases `<use href="#tm-fallback"/>` to a single generic glyph. The icon component references `#tm-${mode}` **directly** — no `symbolIdFor`, no `SPRITE_MODES` set. `colorVarFor(mode) = var(--tm-${mode}, var(--tm-fallback))` lets CSS fall back per-token without a list.
- **Filter chips are data-driven, not a hand-curated list.** `transportModeFilters` becomes a one-liner over the modes actually present in the loaded rows: `[...new Set(modes)].sort().map(m => ({ id: m, labelKey: transportModeLabelKey(m), defaultLabel: m }))`. The chip bar reflects the data, never a maintained subset. **Rationale (the user's call):** hathor must not decide which enum values "matter" — a useless value is removed from the Sobek schema and surfaces *there*, not via hathor curation. The only mode list in hathor is the 21-member `TRANSPORT_MODES` enum, in lockstep with the SDL (`isTransportMode` has a regression test asserting all 21).

### Consequences

- **~140 fewer LOC net** (vs ~100 in the earlier subset draft): beyond the casing engine it also deletes `toSobekTransportMode`, `symbolIdFor`, `SPRITE_MODES`, the `KNOWN_/ALL_/NORMALIZED_` sets, and collapses the 15-line `transportModeFilters` array to a one-liner. `transportMode.ts` 141→~56, `transportModeIconHelpers.ts` 46→~8. Partly offset by ~+45 lines of additive sprite-alias markup + 7 new i18n keys per locale (chips now span all 21). Exact figure from the impl `git diff --stat`.
- Playwright fixtures flip camelCase → UPPER_CASE to mirror the real Sobek wire shape (the normalizer had hidden the mismatch).
- `WATER` (general water transport) stays drawn; `FERRY` (distinct NeTEx ferry-specific mode) rides `tm-fallback` until it earns a glyph — flagged follow-up, not a `WATER` alias.

## Post-login return path rides in OIDC `state`; router hoisted above `AuthProvider` _(2026-10-02)_

### Context

After login the user always landed on `/` (#31). `LoginRedirect` passed `oidcConfig.redirect_uri` — the app root in every environment config — as the per-request `redirect_uri`, and nothing recorded where the login started. Its fallback (and `SessionContext.relogin`) instead passed the current deep URL *as* `redirect_uri`, which only works if the IdP allow-lists arbitrary callback paths.

### Decision

- **`redirect_uri` is always the configured one.** `login(to?)` (`src/auth/authUtils.ts`) no longer takes a redirect URI; it sends the in-app return path as OIDC `state` (`{ returnTo }`), defaulting to the current `pathname + search + hash`. `oidc-client-ts` stores `state` client-side and hands it back as `user.state` in the signin callback — it never travels in the URL.
- **`returnTo(state)` validates on the way back** — only a same-origin relative path (`/…`, never `//…` or `/\…`) is honoured, else `/`.
- **`<BrowserRouter>` moved from `App.tsx` to `main.tsx`, above `AuthProvider`,** so `onSigninCallback` can `navigate(returnTo(user?.state), { replace: true })`. Rejected alternative: keep the nesting and `history.replaceState` + a synthetic `popstate` — smaller diff, but leans on a router implementation detail.
- **Query and hash are part of the return path.** The sidebar editors are `?selected=<netexId>` deep links, so restoring only `pathname` would reopen the list with the editor closed.

### Consequences

- The callback still lands on `/` first (Home renders for a moment) before the navigate.
- Unsaved form content is still lost on a session-expiry re-login — the login is a full-page redirect; only the location is restored.
- e2e can now run a real signin round trip offline: `mockIdp` (`e2e-tests/live-auth-helpers.ts`) fakes discovery / authorize / token, unlike `seedAuth`, which boots already-authenticated and never touches the redirect or callback code.

## Home is the sole Autosys import launcher; `importAction` slot removed _(2026-10-07)_

### Context

The Autosys bulk import had two entry points: the list-head button on `/vehicle-types` (`VehicleTypeView` filling the generic `importAction` slot) and, since #182, the SVV bulk-import button on Home. #90 proposed moving the whole feature to `src/components/import-autosys/` on the premise that it was cross-cutting — consumed by both `vehicles/` and `vehicle-types/`. By the time it was picked up that premise was gone: the `importAsNetexToBackend` consumers it listed no longer existed, and the only code outside the feature touching it was the launcher button, imported by `VehicleTypeView` and `Home`.

### Decision

- **Home is the only launcher.** `VehicleTypeView` no longer renders the import button; `src/pages/Home.tsx` is the feature's single consumer.
- **`vehicle-imports/` stays a `data/<feature>/` folder.** #90 is closed as not planned — one consumer is not cross-cutting, so the 2026-05-22 placement holds.
- **The folder follows the 2026-05-28 segmentation:** `api/` (Shepet/Sobek HTTP, concurrency pool, result assembly, NeTEx frame merge) · `components/` · `types/importTypes.ts` · `utils/` (input parsing, error translation). Tests are colocated with their source, as in the sibling features; the root `__tests__/` is gone.
- **The `importAction` slot is removed** from `ViewConfig`, `GenericDataViewPage` and `DataPageContent` rather than left without a caller. `addAction` is the only list-head action slot.
- **`AutosysImportFloatingMenu` takes `label` and `testId` as required props.** Its defaults (`vehicleType.actions.importMulti`, `import-vehicle-multi-button`) described the removed `/vehicle-types` placement; the locale key is deleted.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Execute #90 — move to `src/components/import-autosys/`** | `components/` is for shared cross-feature code. With Home as the only consumer the move would file a single-consumer feature in the shared tree. |
| **Keep both launchers** | Two entry points to one flow, and the `/vehicle-types` one was the only reason for a cross-feature import and a generic slot. |
| **Keep the `importAction` slot, unused** | Zero runtime cost and a smaller diff against Inanna, but a typed, documented, story-covered slot with no caller reads as a supported extension point. It is three small deletions to restore if an entity ever needs a list-head import. |

### Consequences

- No cross-feature import into `vehicle-imports/` remains; the 2026-05-22 ADR's "deliberate cross-feature import" bullet no longer applies.
- A completed import still redirects to `/vehicle-types?filter=<ids>`; because it now always starts on Home, the redirect pushes a history entry and Back returns to Home.
- e2e opens the dialog from `/` via `home-bulk-import-svv` (`autosys-multi-import.spec.ts`, `import-state-refresh.spec.ts`). The button renders only when authenticated with an organisation selected, so those specs wait for org selection first.
- `vehicle-imports/` is no longer on the 2026-05-28 ADR's "reshaped the next time they're touched" list.

### Out of scope

- Renaming `AutosysImportFloatingMenu` (no longer floating, no longer a menu) or collapsing its remaining look-override props now that there is one caller.

---

## Sidebar forms: label on the field, single-column stack _(2026-10-09)_

> **Superseded 2026-11-11** by [Collection and form pages replace the list views and sidebar editor](#collection-and-form-pages-replace-the-list-views-and-sidebar-editor-2026-11-11).

Supersedes "Horizontal form rows via CSS Grid + `<FieldRow>`" (2026-05-15) for **editable** fields. Read-only rows keep that layout.

### Context

The 2026-05-15 grid sizes its label column to content (`fit-content(12rem)`). In the tabbed VehicleType editor each tab is its own grid, so input width changed with the longest label on the tab — reported in the internal user test (18.09.26) as field widths alternating 30% → 60% → 100%. #198.

### Decision

- **Editable fields carry their own label** (MUI `TextField label`), stacked in `FormStack` (`src/components/FormLayout.tsx`). `FieldRow` is removed.
- **Labels are pinned in the notch** (`shrink`), never resting inside the field: an editor mounts empty and then hydrates, which would animate every label on each row open.
- **Fields are built from `src/components/FormFields.tsx`** — text, number, select-with-none, switch, autocomplete. The primitives own `size`, width and the label rule; forms pass plain values (#188 item 5).
- **Number fields are two thirds wide**, full width below a 16rem container. The field queries the nearest inline-size container, which `FormStack` provides.
- **`FormLayout` + `MetaRow` stay** for read-only label/value rows.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep the two-column grid, fix the label column width** | A fixed column either truncates long nb/en labels or wastes the rail on short ones; the rail is ~18rem at its default width. |
| **Static `<InputLabel>` stacked above the input** | Smallest diff, but taller rows and not what MUI ships; the notch label costs no extra row height. |
| **Pin labels via theme `defaultProps`** | Would also change the header org picker and the import review input, which are not sidebar forms. |

### Consequences

- Row height goes back up (~40px field + 16px gap) — the vertical space the 2026-05-15 ADR reclaimed is traded for stable widths.
- An `Autocomplete`'s DOM id goes on the `Autocomplete`, not the inner `TextField`, so the label and the combobox input share it.
- `FormLayoutSkeleton` sections are either label+value rows or `stacked`.

## Feature flags live in `sandboxFeatures`; one flag per feature _(2026-10-21)_

### Context

Deck plans are not ready for every environment, but their route, nav item, Home cards and the references to them elsewhere (vehicle-type column, multi-import count) were always on (#202). Each environment's `config.json` lives in `hathor-deployment-config`; only dev and localhost are in this repo (`.github/environments/`). enki and abzu already gate per-installation features from `config.json` under `sandboxFeatures`.

### Decision

- **One place for flags.** `sandboxFeatures.<Feature>` (PascalCase, `SandboxFeatures` in `src/contexts/configContext.ts`), as in enki. `useIsFeatureOn()` (`src/config/featureFlags.ts`) is the only reader.
- **One flag per feature.** `sandboxFeatures.DeckPlans` covers the `/deck-plans` route, nav item and Home cards, and the deck-plan references on other screens: the vehicle-type deck-plan column and the multi-import deck-plan count.
- **A missing key is off.** Each environment opts in; dev and localhost set `DeckPlans: true`.
- **Lists declare their gate.** Menu items, Home `SiteType`s and table columns take an optional `flag`; the component that renders the list drops entries whose flag is off.
- **A config URL is not a flag.** `sandboxFeatures.AutosysImport` gates the SVV bulk import on Home; `applicationGetAutosysUrl` only says where Autosys lives.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Separate flag for references (`enableDeckPlanRefs`)** | Referencing something you can neither register nor see is not useful, and two independent flags add states nobody needs (PR #203 review). |
| **Top-level `enable*` booleans beside `sandboxFeatures`** | Two ways to read a flag in one project; `sandboxFeatures` can carry every flag. |
| **Missing means on** | A new environment would show unfinished features until someone remembers to turn them off. |
| **A set URL turns its feature on (`applicationGetAutosysUrl` present → SVV import shown)** | One key doing two jobs: an endpoint can't be validated as required while its absence also means "off", and turning a feature off means deleting the URL (#202). |
| **Build-time flags (`import.meta.env` / `define`)** | One image is deployed to every environment with its own `config.json`; a build-time flag needs a build per environment. |

### Consequences

- Deck plans and their references disappear in every `hathor-deployment-config` environment until that repo sets the flag; a PR there follows this one.
- A misspelt key reads as missing, i.e. off, with no error.
- Deck-plan code still ships in the main chunk when the flag is off. Size at ed3c6b1 (0.109.0), from source maps:

| Part | Size |
|---|---|
| `src/data/deck-plans/**` in the main chunk | 16.0 kB min (components 8.5, hooks 3.7, utils 2.4, api 1.0) |
| Main chunk total | 1,098.68 kB min / 336.78 kB gz |
| `netex-deckplan-editor` web component | 154.57 kB min / 48.36 kB gz, own chunk, loaded on first deck render (`loadDeckRenderer.ts`) |
| `sample-deck-plan.xml` | ~20 kB, fetched at runtime (`loadGhostDeckPlan.ts`) |

### Out of scope

- Loading the deck-plan code lazily behind `sandboxFeatures.DeckPlans`, as enki does for its `sandboxFeatures` from `src/ext/<Feature>/`.

## SVV import: one bulk request to shepet, its XML posted to Sobek untouched _(2026-10-27)_

### Context

The SVV (Autosys) multi-import sent one `GET` per plate to shepet and built the Sobek document in the browser: it merged the ResourceFrames, deduplicated entities, injected `OperationalNumber` and added the owning ResponsibilitySet (#214). entur/shepet#39 moves that work into shepet behind `POST …/autosys/vehicles?dataOwner=`. Against that shepet, the client-side assembly put `DefaultResponsibilitySetRef` after shepet's `DefaultLocale`, so Sobek refused the import with an XSD order error (500).

### Decision

- **One `POST` per import**, at config key `motorVehicleRegistryProxy` (the full bulk endpoint URL). `applicationGetAutosysUrl` is gone.
- **Shepet's XML goes to Sobek as returned.** Hathor parses it only to count entities for the confirm step (`assembleAutosysResults.ts`). Verified live: Sobek accepts it, including the `fetchError-*` KeyList.
- **Per-plate failures come from shepet's KeyList** (`fetchError-registrationNumber-<i>` / `fetchError-message-<i>`) and still go through `translateAutosysError`. If the whole request fails, the wizard stays on Review and shows that one error.
- **The fetch progress bar is indeterminate**, because there is one request and so no per-plate progress.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep the per-plate path behind a feature flag** | It no longer works against shepet#39 (see Context), and a flag would keep two document builders alive. |
| **Chunk large imports client-side** | Shepet has no cap yet. Revisit if a real import hits a gateway timeout. |

### Consequences

- An environment needs a shepet with #39 deployed before its import works.
- Shepet sends no DeckPlans, so the confirm step's deck-plan count is 0.

## Editors read their record by id; "saved" means re-read _(2026-11-03)_

### Context

`?selected=<id>` resolved the editor's record by copying the row out of the list (`useUrlEditorSelection`). The editor could not mount without the list, a same-id save never pushed the fresh row back in, and success hung on the list reload. Vehicle's list reload swallowed its own failure, so "saved" showed over a stale table; deactivate (all three) went green before the reload, so a failed one showed green and amber together (#237).

### Decision

- **One by-id read per editor**: `useEntityRecord(id, fetchX)` (`src/hooks/useEntityRecord.ts`) with a by-id fetcher in each feature's `api/` (`fetchVehicle`, `fetchVehicleType`, `fetchDeckPlan`). The URL carries only the id; `useUrlEditorSelection` passes `id` (`''` = create) and re-mounts only when the id changes.
- **Derived, not synced**: the record is keyed on org + id, and only the latest request may write it. A late response for an older key is dropped, and a key change never shows the previous record.
- **"Saved" = the record was re-read.** The re-read re-baselines the form. The list reload runs alongside; if it fails, the editor shows the stale-list warning instead of success. Deactivate shows green only after the list reload.
- All three list `refetch`es reject on failure (`fetchVehiclesAndApply` now re-throws).

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep the list row, re-commit the editor on refetch** | Re-mounting drops mode and snackbars; the editor still can't live outside the list. |
| **Success on the list reload (as before)** | Ties a record's write to a different query's health (list errors: #229). |

### Consequences

- An editor needs only an id. That is the first half of a standalone `/<entity>/:id` page; the sidebar-coupled I/O (`useCloseSliderParam`, `useSidebarCreateAdvance`, `EditorRail`) is #238.
- Mocks must answer the by-id `filter.netexIds` read like Sobek, including the saved values after a write (`e2e-tests/deck-plan-edit-sidebar.spec.ts`).
- A create still re-mounts the editor when `?selected=new` advances to the new id, so its success snackbar does not survive; unchanged by this decision.

## One entity editor: flow, hook, frame _(2026-11-03)_

### Context

The vehicle, vehicle-type and deck-plan editors each carried a copy of the same state machine (mode, save, cancel, deactivate, snackbars), the same chrome and a byte-identical deactivate hook. The copies had drifted. Form state came in three shapes, and so did Cancel (a parsed JSON key, a re-hydrate, a `restore`). Vehicle blanked its form on a null record, DeckPlan's badge dropped the version, and the blank-name label was an untranslated constant ×3. None of them checked that a save was still for the selection on screen, so a create whose list reload landed after the user picked another row could still rewrite `?selected=` (#238).

### Decision

- **One flow**: `runSave` / `runDeactivate` (`src/hooks/entityEditorFlow.ts`) are plain async functions over injected callbacks, with `live()` checked after every await. They are vitest-tested without a React harness.
- **One hook**: `useEntityEditor` (`src/hooks/useEntityEditor.ts`) wires `useEntityRecord`, the feature's `createFormState` binding (`baseline`, `rebase`, `restore`, `normalise`) and the flow, and returns ready-made `EditorRail` props. `live()` goes false on unmount; `useUrlEditorSelection` re-mounts the editor when the selection or the org changes.
- **Host-agnostic**: router I/O arrives as `onClose` / `onCreated` (`EntityEditorHostProps`), built by `useUrlEditorSelection` from its `paramKey`. The hook and `*Details` never touch `useSearchParams`.
- **One frame**: `EditorFrame` (`src/components/sidebar/EditorFrame.tsx`) draws the skeleton, the not-found view, title + `NetexId`, the read-error `BodyState` with Retry, the four snackbars and the rail.
- Each feature declares only `fetchById`, `formState`, `write`, `withNewId`, `deactivateRequest`, its copy keys, its body and `canSubmit`.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Shared frame only, state machine stays per feature** | The drift was in the state machine, not the chrome. |
| **Keep three copies, align them by review** | They had already drifted once (#237 aligned them); nothing stops it again. |

### Consequences

- A standalone `/<entity>/:id` page needs only a host that supplies `onClose` / `onCreated`. `EditorFrame` still renders the sidebar `EditorRail`.
- Visible changes: blank names read `common.unnamed`, a failed record read offers Retry, DeckPlan's badge shows the version, and a DeckPlan patch or stale-body refusal shows as a save error (red), no longer a warning.
- The per-feature save hooks are now stateless request wrappers; `useEntityEditor` owns `saving` and the save error.

---

## Collection and form pages replace the list views and sidebar editor _(2026-11-11)_

### Context

Epic #252 rebuilt each entity's screens as a collection page (`createEntityCollection`, `src/components/collection/`) and a full-page form editor (`EntityDetailsShell`, `EditorFrame`) under `/next/*`, beside the old `GenericDataViewPage` list with its resizable sidebar editor. User test II (2026-11-03) and the internal test favoured the new pages; keeping both doubled every editor (a sidebar form and a form page per entity) and every e2e flow.

### Decision

- `/vehicle-types`, `/vehicles`, `/deck-plans` (+ `/:id`, `/new`) serve the collection and form pages; `/next` and the `Collections` flag are gone.
- The old `?selected=<id>` deep link redirects to `/<entity>/<id>` (`CollectionPage`), so bookmarks and shared links keep working.
- The form page is the only editor host: `useEntityEditor` returns neutral `EditorActions` (no `EditorRail` props), and it opens in edit; View is only a read-only state (deactivated, or a save / read settling).
- `EditingContext` keeps only the dirty flag: the header's organisation picker asks through `DiscardDialog` before an org switch drops unsaved edits. An org switch re-mounts the editor, the create page too.
- Deleted: `GenericDataViewPage`, `viewConfigTypes`, `components/data`, `components/search` (+ header search), the sidebar (`Sidebar`, `EditorRail`, `editorHost`, the sidebar forms) and their hooks.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep the old views behind a flag for a while** | Two editors per entity to keep in step, and nobody needed the old one after the user tests. |
| **Redirect `/next/*` too** | Only testers with the flag on ever saw it. |

### Consequences

- An Autosys import lands on `/vehicle-types?filter=<ids>`, read once as the collection's `initialFilters` and dropped from the URL when its chip goes.
- Search, filter and sort are the collection's own state, per page visit; nothing is global any more (the #141 leak can't recur).
- `src/components/sidebar/` now holds only the form-page frame (`EditorFrame`) and its stories; the folder name is historical.


---

## Contractual vehicle types share the vehicle-type pages, keyed by `kind` _(2026-11-12)_

### Context

Sobek stores two vehicle-type kinds behind one GraphQL type, told apart by `vehicleTypeKind` (`PHYSICAL`, `CONTRACTUAL`). Hathor only read and wrote `PHYSICAL` (#358).

### Decision

- One page set (`VehicleTypeCollectionPage`, `VehicleTypeDetailsPage`) takes `kind`; each kind gets its own routes and menu item: `/vehicle-types`, `/contractual-vehicle-types` (`App.tsx`).  The contractual list later became a view of the register page (`/contractual-vehicle-types`); its form pages still use `VehicleTypeDetailsPage`.
- What differs per kind — route, i18n keys, test ids, `showVehicles` — is one entry in `vehicleTypeKindConfig.ts`. Fetch, fetch-by-id and serialize pass the kind to Sobek.
- `kind` defaults to `PHYSICAL`, so the vehicle form's type picker and the Autosys import are unchanged.
- No Vehicles section on a contractual type: a vehicle may only refer to a physical one.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **A `contractual-vehicle-types` feature folder** | A copy of every vehicle-type file for one changed filter value. |
| **One list with a kind filter chip** | Mixes two things users manage separately, and a create would need to ask for the kind first. |

### Consequences

- Fields, sections and controls are shared, so a field added to one kind shows on both.
- No e2e spec covers the contractual pages yet.

---

## Lists use the page width, ids show their local part, bus pictures sit behind a flag _(2026-11-13)_

### Context

The review comments on PR #296, carried to #364, found three things on the new pages: lists stopped at 1200 px with empty space to the right and the vehicle form used under half the width (#370); the Id column read `::1004` (#372); and the bus pictures were not ready for every environment (#369).

### Decision

- **Width** (#375): `PageShell` drops its 1200 px cap, so lists fill the page. A form page centres in a frame of up to `FORM_PAGE_MAX_WIDTH` (75rem, `formWidth.ts`); its form column takes what the aside or table of contents leaves. With neither, it is one 500 px column, centred.
- **Ids** (#374): `compactId` shows the local part (`1004`); the full id is on hover, and the id filter still matches the local part, `::1004` or the full id (`idMatches`, `values.ts`).
- **Pictures** (#373): `sandboxFeatures.BusPictures` gates the card picture and the form page's picture aside; on in dev, localhost, the e2e fixtures and Storybook.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **Keep the 1200 px cap, centre it** | The lists have more columns than fit; the space was the complaint. |
| **Hide the Id column** | The id is how users and Sobek logs name a record. |
| **Remove the pictures** | They tested well; only the environments not ready for them need them off. |

### Consequences

- jsdom cannot evaluate `:has()`, so no unit test covers the narrow form frame (`[data-form-narrow]`).
- With the flag off, `@entur/iteru-3dbus` and `three` still ship in the bundle.

---

## Themes come from `themeConfigs`; Nationale ships only from the deployment _(2026-11-16)_

### Context

Theming was one boolean, `useCustomFeatures` (Settings "Enable custom theme & icons"), switching between the deployment's `themeFilePath` and the demo theme `public/default-theme-config.json` (#202). The theme asked for Entur's font Nationale but nothing loaded it (#255). Nationale is licensed by Playtype for official Entur products only; this repo is public (EUPL) and forked. abzu (`entur/abzu` `23b32c4`) lists themes in `bootstrap.json` `themeConfigs`, loads fonts from a theme's `fonts.faces`, and keeps Nationale out of git (`.gitignore:32-36`, `THEME_CONFIG_GUIDE.md:511-524`).

### Decision

- **`themeConfigs: string[]`** in `config.json` replaces `themeFilePath`; the first entry is the default, two or more give a picker in Settings, the pick is kept in localStorage (`CustomizationContext`). None listed → MUI's plain theme.
- **A theme loads its own fonts.** `fonts.faces` in the theme JSON becomes `@font-face` rules (`src/theme/themeFonts.ts`), abzu's shape.
- **Nationale lives in `entur/hathor-deployment-config` only** — the woff2 files, the `fonts.faces` that point at them, and the `"Nationale"` family name (hathor-deployment-config#9). Whatever abzu ships, no theme in this repo asks for a licensed font (`theme-{dev,localhost}.json`: `Arial, sans-serif`); without the deployment theme, hathor renders in Arial.
- **The demo theme and the custom/default icon switch are gone.** Icons always resolve custom first, default as fallback (`iconLoaderUtils.ts`).

### Alternatives considered

| Option | Why rejected |
|---|---|
| **`@entur/typography` as a dependency** | Puts Nationale into every build of a public, forkable repo, forks included. |
| **A config key with a font stylesheet URL (#255's first plan)** | A second mechanism beside the theme; abzu's `fonts.faces` already carries the font with the theme that uses it. |
| **Keep the demo theme as a second entry** | Nobody uses it; a picker needs a second real theme. |

### Consequences

- Rollout follows hathor-deployment-config#8: the deployment lists `themeConfigs` beside `themeFilePath` before this release, and drops `themeFilePath` after it.
- A first visit paints in Arial, then swaps to Nationale once `config.json` → theme JSON → font load (`font-display: swap`).
- The type scale and weights live in code (`TYPE_SCALE`, `createThemeFromConfig.ts`, #258); a theme JSON carries data only — palette, logo, `fonts.faces`, `fontFamily` — so the deployment themes set no `fontWeight*` (hathor-deployment-config#10).

## Form fields are Linje's TextField: the label inside the box _(2026-11-17)_

### Context

User test II (S5, #260) found MUI's floating labels animating while a form hydrates, and colliding with a native date input's mask; the first fix pinned every label above its field. Linje's TextField and Dropdown keep the label inside one 48 px box instead: resting mid-field, moving to the box's top at 12 px once focused or filled (`@entur/form` `BaseFormControl.scss`, `InputGroupLabel.scss`). Hathor follows Linje.

### Decision

- **Form-size fields (48 px) are Linje's box** (`MuiInputLabel` / `MuiOutlinedInput` / `MuiAutocomplete` in `createThemeFromConfig.ts`): 16 px inline padding, radius 8, label inside in `Text/Subdued`, the value 4 px off the bottom, the outline's notch closed. Selects and autocompletes are the same box, as Linje's Dropdown.
- **A native date input pins its label at the top** (`FormFields.tsx` `fieldBase`): its dd/mm/yyyy mask is always drawn, so a resting label would overlap it.
- **Small fields keep MUI's 40 px outlined field**: the collection toolbar (no label, so Linje's ring at offset 0) and the header's organisation picker (label in the outline's notch). A Linje small field (32 px) has no room for a label inside. The filter panel was one too; since 2026-11-19 (#392) it uses the form-size field: a popover has the room, and a notched label blocks Linje's focus ring.
- **The header's organisation picker** matches enki's provider picker: label pinned in the notch ("Select organisation"), transparent on the navy — white text, Linje `Text/SubduedAlt` label, `--stroke-contrast` outline, focus as the outline turning white (a ring is a plain box and would strike through the label) (`MuiAppBar` override).

### Alternatives considered

- **Labels pinned above every field** (S5's first fix) — no animation, but not Linje's anatomy; in the 64 px header, label and field took 56 px.
- **Pinned labels inside** (Linje's `disableLabelAnimation`) — no hydrate animation, but an empty form would show every label at the top; Linje's default moves the label.
- **No visible label on the header picker** (aria-label only, as before) — fails WCAG 3.3.2.

### Consequences

- A form page's labels move up as the editor hydrates its values, as Linje's do.
- The header picker's 40 px is MUI's small height, as in enki, off Linje's 32 / 48 scale.

## Linje is a reference, not a dependency; Base UI fills MUI's gaps _(2026-11-19)_

### Context

Hathor follows Linje's look on MUI (`linje-on-mui` skill), and the 2026-11-16 ADR already keeps `@entur/typography` out because of Nationale. A scan of the published packages (`@entur/button` 5.2.2, `form` 10.3.2, `alert` 0.22.2, `chip` 0.14.0) found more than the font:
- `@entur/typography` 3.2.1 bundles the Nationale files, and 10 of the packages depend on it.
- Focus rings are a hardcoded `outline: 2px solid #181c56` (11 rules in form and button), so no token reaches them.
- `Switch` sets its colour from JavaScript as an inline style.
- The default labels are Norwegian (`Lukk`, `Fjern …`, `Velg alle`).

PR #396 (#395) then hand-wrote a number parser, because MUI 9.5 has no number field (`@mui/material` docs: "does not include a number field component out of the box"). Base UI's `NumberField` has one.

### Decision

- **No `@entur/*` package in hathor.** Linje's docs, checkout and token JSON are the spec, and the values are copied into the theme.
- **Behaviour comes from a library.** Use an MUI component if there is one. If not, use Base UI's headless part (`@base-ui/react`), styled from the MUI theme and trimmed to Linje's anatomy. Write your own only when neither library has it, with a `shortcut:` comment.

### Alternatives considered

| Option | Why rejected |
|---|---|
| **`@entur/*` components** | Nationale reaches every fork's build. Focus rings and the switch colour ignore the theme. Labels are Norwegian by default. |
| **Hand-rolled behaviour where MUI stops** | Re-invents parsing, keyboard and ARIA, and each copy is tested only by its own unit tests. |

### Consequences

- `@base-ui/react` is a dependency, first used by `FormNumberField` (#395, `FormFields.tsx`): it refuses letters as you type, so #396's first version, a hand-written error state and editor wiring, is gone. Its behaviour is listed under Numbers in the `linje-on-mui` skill's `components.md`.

---

## Inanna is hathor's origin, not its upstream _(2026-11-19)_

### Context

Hathor began as a fork of Inanna, Entur's React data-registry starter. Since then the list views, sidebar editor, menu, theming and icon switch that came with it were replaced (2026-05-29, 2026-11-11, 2026-11-16), and no Inanna change has been merged in. The docs still told readers to follow the Inanna *extend-fork* workflow and the global `inanna-fork` skill, whose steps describe the Generic Data View pages that hathor deleted.

### Decision

- Hathor does not follow Inanna. Docs name Inanna only where it explains history; the earlier ADRs here keep their "Inanna's scaffold shipped …" context.
- `DEV_GUIDE.md`, a stub pointing at the `inanna-fork` skill, is deleted; `CLAUDE.md` (*what*) and this file (*why*) replace it.

### Consequences

- How to add an entity lives in `CLAUDE.md` *Collection + form pages*, not in the `inanna-fork` skill.
- No "smaller diff against Inanna" argument in future ADRs.

---

## Side navigation is Linje's SideNavigation, always open on desktop _(2026-11-24)_

Supersedes the desktop half of _"Replace right-anchored Menu Drawer with persistent left Nav Rail"_ (2026-05-29). The mobile drawer and the `--nav-rail-width` reflow stay.

### Context

The usertest (#260) found the collapsed rail icon-only. Measured against Linje (#418), the M3 rail differed in colours, sizes, the active marker and the collapse itself. Linje is the hard rule for hathor's UI.

### Decision

- From Linje's desktop breakpoint (`breakpoints.large`, 800 px) the side navigation is always open: no collapse, no rail hamburger, no tooltips. Below it, the same items sit in a temporary Drawer, opened by the header's menu button.
- Linje's `SideNavigation` values: tint background, subdued hover, a divider under each item, a 4 px bar and a bold label on the active item, 16 px icons. Text, icons and bar use Linje's fixed Accent, not the theme's primary.
- Width `RAIL_W` 21 rem, measured: the longest label (nb "Kontraktuelle kjøretøytyper", bold) needs 321 px in Nationale and Arial. In rem it grows with the font size; a longer label wraps.

### Alternatives considered

| Option | Why rejected |
|---|---|
| Linje's `CollapsibleSideNavigation` (80 px, edge button) | Collapse isn't needed on desktop; icon-only items were the usertest finding. |
| Keep the M3 rail as a deviation | Linje is the hard rule. |
| Colours from the theme palette | A theme with another primary would recolour Linje's navigation. |

### Consequences

- `NavRailContext` holds only the drawer's open state; the `hathor:navRailExpanded` localStorage key is no longer read or written.
- From 800 px the content starts 21 rem in. Between 600 and 800 px, where the old rail stayed, the drawer is used.
- Menu labels get re-measured when one grows (`linje-on-mui` `components.md`, SideNavigation).

---

## The register moves into the app piece by piece, Kjøretøy first, behind `sandboxFeatures.Register` _(2026-12-07)_

### Context

The register prototype (`src/prototypes/register/`) is one landing page with three views (Kjøretøy, Flåter, Kontraktskjøretøy), a details panel and fleet actions, on hard-coded rows and Norwegian text. Sobek now has `Fleet` (`fleets`, `Vehicle.fleets`, `addToFleet` / `removeFromFleet`), but still no agreement names, no requirement summaries and no link between an operator's fleet and a contract fleet.

### Decision

- **Generic parts move to `src/components/register/`**, translated through i18next: `RegisterTable`, `FilterChip`, `ColumnPicker`, `SidePanel`, `StatusLine`, `OpenRowButton`, `FleetBadge`, the page frame (`pageStyle.ts`) and the sketch's tokens (`registerStyle.ts`, `panelStyle.ts`). The prototype imports them from there, so the story and the app draw the same pieces.
- **The app page is built on real data, one view at a time.** Kjøretøy is `/register` while it is flagged, then `/vehicles` (`data/vehicles/components/register/`): a `Vehicle` from the vehicles query folded into a row (`toRegisterRow`), with its fleets from `Vehicle.fleets`. Flåter and the fleet actions follow; Kontraktskjøretøy waits for Sobek's agreement model.
- **Behind `sandboxFeatures.Register`**, route and nav item, alongside `/vehicles` and `/vehicle-types`, which stay until the register replaces them.
- **Search and filters run in the browser** over the organisation's full list, as the prototype does and as `useVehicles` already fetches it. `VehicleFilter` has no filter on fleet or registration number.
- **The row's model summary** ("Buss · 12,0 m · Lavgulv …") and the panel's history are left out: the vehicles query carries only the vehicle type's name and mode, and Sobek returns no per-vehicle history.

### Alternatives considered

| Option | Why rejected |
|---|---|
| Mount the prototype's `RegisterLanding` in a route | Its fleet changes are kept in memory and lost on reload; in the app they would look saved. |
| Replace `/vehicles` straight away | The register has no create or edit of its own yet; the form pages stay the way in. |
| One query for vehicles, fleets and types | Each is read on its own today; the register joins what the vehicles query already returns. |

### Consequences

- `Vehicle` gains `dataOwnerRef`, `changed` and `fleets`; the vehicles query and its fixtures carry them.
- `useFleets` and the `Fleets` query feed the Flåter view and the fleet choices.

### Fleets (added 2026-12-07)

- **The page is `src/pages/register/RegisterPage.tsx`**: it spans vehicles and fleets, so it is not an entity's page. Kjøretøy and Flåter are `/vehicles` and `/fleets`; the open row and the filters are in the query string.
- **Vehicles are put in fleets for real**, on `addToFleet` / `removeFromFleet`. A change is planned first (`planFleetChange`): a vehicle already in, or not in, a fleet is left out, so the message says only what changed and Undo is the same steps the other way round. Sobek takes one fleet per call, so several fleets are several calls, stopped at the first failure; the lists are read again afterwards, without the loading page, so the table keeps its ticks and search.
- **Only the organisation's own physical fleets can be chosen**; a fleet shared with it is read only. A contract fleet holds requirements, not vehicles.
- **"Koblet til" is a convention**: the physical fleet and the contract fleet that share a contract number. Sobek has no such relation; if it gets one, `toFleetRows` is the one place to change.
- **Left out:** agreement names, "Kravdekning" (requirements met) and creating or editing a fleet, none of which Sobek's schema carries or the page offers yet. No button that does nothing.

### The register replaces the vehicle list (added 2026-12-08)

- **`/vehicles` is the register.** It was built at `/register`; the route is now the vehicles' list itself. `VehicleCollectionPage`, `vehicleCollectionConfig` and the vehicles collection story are removed; the nav rail and the home card keep pointing at `/vehicles`. `/register` was never released, so it has no redirect.
- **`/vehicles/:id` stays** as the vehicle's own page (and `/vehicles/new`), until "edit one vehicle" is rebuilt in the register. Back returns to `/vehicles`, the register.
- **The `Register` flag is gone**, since a flag-off app would have no vehicle list. The page is on for everyone, with its fleet changes.
- **The side navigation is gone.** The nav rail, its drawer and the header's menu button are removed. The lists share one bar, `RegisterNav` (Kjøretøy, Flåter, Vehicle types, Contractual vehicle types, Deck plans), shown under the title by `CollectionShell` on each list; Kjøretøy and Flåter are `/vehicles` and `/fleets`, one page with two views, and the others keep their own addresses. Home is reached by the header's logo, and a form page by its list or Back. The bar is not on the form pages or on Home.
- **e2e:** `vehicles.spec.ts` enters the form page from the register's details panel; the Cards toggle and focus-ring tests belonged to the old list and are dropped. The import-state-refresh check no longer visits the vehicles list (no Edit links, filters in its own URL).

---

## BusPicture derives the bus's shape from its length _(2026-12-15)_

### Context

A bus picture was the standard 12 m bus with the record's length, width and height on top, so nearly every picture was a one-section, two-axle bus. Sobek's VehicleType has `length`, `width`, `height` and `lowFloor`, and nothing on sections, axles, doors or decks. `@entur/iteru-3dbus` (branch `simple-editor`) has `fromSpec`, which builds a complete input from a few facts, but the library should stay lean.

### Decision

The derivation lives in Hathor (`src/components/bus-picture/utils/busShape.ts`); `toBusInput` calls it for both `BusPicture` and `BusView`. Length decides the body: under 13 m rigid with 2 axles and doors 2+2; 13 m up to 15 m rigid with 3 axles, 2+2+2; 15 m to 20 m articulated (two sections, 3 axles, 2+2+2); **above 20 m three sections, 4 axles, doors 2+2+2+2**. A bus 4.0 m tall or more is a double-decker, drawn rigid; `doubleDecker` can be passed explicitly and then wins over the height. `fromSpec`'s rendering choices (tyre by length and decks, twin rear axle, window bands) are adopted. A dim a record lacks or Hathor can't draw (outside 7.5–30 m length) is still drawn as the default and named in the note.

### Alternatives considered

- Extend `applySpec` over the standard bus (the first port): keeps two layers and the generic baseline.
- Import `fromSpec` from the package branch: grows the library.
- Read double-decker from `keyValues` or a form field now: needs a convention agreed with Sobek; the explicit flag leaves room for it.

### Consequences

Every picture changes. The thresholds are a proposal tuned against the package's `validate` (the sweep in `busShape.test.ts`), not Nordic regulation data. A tall single-decker coach under 4.0 m is right, one over it is drawn with two decks until a record can say otherwise.
