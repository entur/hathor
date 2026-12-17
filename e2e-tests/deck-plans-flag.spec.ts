import { test, expect, type Page } from '@playwright/test';
import { interceptVehicleTypesQuery } from './autosys-helpers';
import { IS_LIVE, seedAuth, selectFirstOrg } from './live-auth-helpers';

/**
 * Deck-plan feature flag (#202) — `sandboxFeatures.DeckPlans` gates the deck-plan
 * screens and the references to them on /vehicle-types.
 *
 * Workflow:
 *   seedAuth with DeckPlans on (fixture default) or off (config override)
 *   → goto / and wait for the org-gated vehicles links → assert deck-plan
 *   links present / absent; goto /deck-plans with DeckPlans off → lands on /;
 *   goto /vehicle-types → assert the "Deck Plan" column header present / absent
 * Covers:
 *   - on: the registry bar's item, Home's card and create action link to /deck-plans(/new);
 *     the vehicle-type collection shows the Deck Plan column
 *   - off: no link into deck plans anywhere; a direct visit redirects to /; no Deck Plan column
 *   - (the multi-import deck-plan count is covered in autosys-multi-import.spec.ts)
 * Modes:
 *   - mock (E2E_BACKEND unset): intercepts `vehicleTypes`; orgs come from seedAuth's lookups
 *   - live (E2E_BACKEND=true): same assertions against real Sobek data — the flag is
 *     client-side config, served by route interception in both modes
 */

// Replaces the fixture's flags whole: only DeckPlans differs from config-with-auth.json.
const DECK_PLANS_OFF = { sandboxFeatures: { DeckPlans: false, AutosysImport: true } };
const DECK_PLAN_COLUMN = 'Deck Plan';

/** Any link into deck plans: Home's card and create action, and the registry bar's item. */
const deckPlanLinks = (page: Page) => page.locator('a[href*="/deck-plans"]');

/** The registry bar's item for /deck-plans (the bar is on the lists, not on Home). */
const navDeckPlanLink = (page: Page) =>
  page.getByTestId('register-nav').locator('a[href="/deck-plans"]');

/** The vehicle-type collection's Deck Plan column header. */
const deckPlanColumn = (page: Page) => page.getByRole('columnheader', { name: DECK_PLAN_COLUMN });

/** Home with an organisation selected — the org-gated vehicles card marks the cards as rendered. */
const openHome = async (page: Page) => {
  await page.goto('/');
  await selectFirstOrg(page);
  await expect(page.locator('.app-content a[href$="/vehicles"]')).toBeVisible();
};

/** /vehicle-types with its grid rendered. */
const openVehicleTypes = async (page: Page) => {
  if (!IS_LIVE) await interceptVehicleTypesQuery(page);
  await page.goto('/vehicle-types');
  await selectFirstOrg(page);
  await expect(page.getByRole('link', { name: /^Edit / }).first()).toBeVisible();
};

test.describe('sandboxFeatures.DeckPlans', () => {
  test("on: the registry's bar and Home link to /deck-plans", async ({ context, page }) => {
    await seedAuth(context);
    await openVehicleTypes(page);
    await expect(navDeckPlanLink(page)).toBeVisible();
    await openHome(page);
    await expect(page.locator('.app-content a[href="/deck-plans"]')).toBeVisible();
    await expect(page.locator('.app-content a[href="/deck-plans/new"]')).toBeVisible();
  });

  test('on: the vehicle-type collection shows the Deck Plan column', async ({ context, page }) => {
    await seedAuth(context);
    await openVehicleTypes(page);
    await expect(deckPlanColumn(page)).toBeVisible();
  });

  test('off: no link into /deck-plans', async ({ context, page }) => {
    await seedAuth(context, DECK_PLANS_OFF);
    await openHome(page);
    await expect(deckPlanLinks(page)).toHaveCount(0);
    // The registry's bar is there, without the deck-plan item.
    await openVehicleTypes(page);
    await expect(page.getByTestId('register-nav')).toBeVisible();
    await expect(navDeckPlanLink(page)).toHaveCount(0);
  });

  test('off: a direct visit to /deck-plans redirects to /', async ({ context, page }) => {
    await seedAuth(context, DECK_PLANS_OFF);
    await page.goto('/deck-plans');
    await expect(page).toHaveURL(url => url.pathname === '/');
  });

  test('off: the vehicle-type collection hides the Deck Plan column', async ({ context, page }) => {
    await seedAuth(context, DECK_PLANS_OFF);
    await openVehicleTypes(page);
    await expect(deckPlanColumn(page)).toHaveCount(0);
  });
});
