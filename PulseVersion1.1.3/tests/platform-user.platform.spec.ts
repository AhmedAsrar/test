import { test, expect, request as pwRequest } from '@playwright/test';
import { PLATFORM_USER, INVALID_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Platform-tier user flow — user "QA Test" (aahamed+10@alectechnologies.com),
 * role **QA Platform Tester**.
 *
 * Design rule (confirmed by the product owner): platform-tier roles have GLOBAL
 * access to every organisation, hierarchy and device — no resource scope is
 * assigned (an empty `resourceScope` is expected and correct).
 *
 * The backend already honours this (see PU-B1). The UI, however, currently
 * blocks the user with "No Organization Access" — tracked as BUG-10. The
 * expected-behaviour checks are therefore marked `test.fail()` so the suite
 * stays green today and will flag the moment the bug is fixed (the tests will
 * "unexpectedly pass").
 *
 * Runs under the `platform` project (storageState = platform.json).
 */

const bodyText = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

/* -------------------------- Authentication -------------------------- */
test.describe('Platform user — Authentication', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('PU-A1 · valid login stores a session', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(PLATFORM_USER.email, PLATFORM_USER.password);
    await expect(page).not.toHaveURL(/\/login/);
    expect(await login.getToken()).toBeTruthy();
  });

  test('PU-A2 · wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.attemptLogin(PLATFORM_USER.email, INVALID_USER.password);
    await expect(page).toHaveURL(/\/login\/?$/);
    expect(await login.getToken()).toBeFalsy();
  });
});

/* --------------- Backend grants global access (PASSES) -------------- */
test.describe('Platform user — Backend access', () => {
  test('PU-B1 · backend returns the full hierarchy tree (global access)', async ({ page }) => {
    await page.goto('/');
    const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
    expect(token).toBeTruthy();

    const ctx = await pwRequest.newContext();
    const res = await ctx.get('https://test.be.alt-pulse.com/api/hierarchy/full-tree/data', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(200);
    const text = await res.text();
    // A platform user should be able to read the onboarded organisation(s).
    expect(text).toMatch(/ALEC/);
    await ctx.dispose();
  });

  test('PU-B2 · resource scope is empty (expected for a platform user)', async ({ page }) => {
    await page.goto('/');
    const scope = await page.evaluate(() => {
      try {
        return JSON.parse(localStorage.getItem('pulse-resourceScope') || '{}');
      } catch {
        return {};
      }
    });
    expect(Array.isArray(scope.organizations) ? scope.organizations.length : 0).toBe(0);
  });
});

/* ------- Expected global access in the UI (BUG-10 — test.fail) ------- */
test.describe('Platform user — Global access in UI (BUG-10)', () => {
  test('PU-C1 · Dashboard should show org data, not "No Organization Access"', async ({ page }) => {
    test.fail(true, 'BUG-10: platform user is shown "No Organization Access"');
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    // With global access the dashboard should render org content (a greeting or
    // a HEALTH SCORE). Under BUG-10 it renders "No Organization Access" instead,
    // so this positive assertion times out and the test (correctly) fails.
    await expect(
      page.getByText(/HEALTH SCORE|Good (morning|afternoon|evening)/i).first(),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('PU-C2 · Asset Management should show devices for a platform user', async ({ page }) => {
    test.fail(true, 'BUG-10: platform user sees 0 devices / No equipment data');
    await page.goto('/asset-management');
    await page.waitForLoadState('domcontentloaded');
    const body = await bodyText(page);
    const devices = Number(body.match(/(\d[\d,]*)\s*devices\s*across/i)?.[1]?.replace(/,/g, '') ?? 0);
    expect(devices).toBeGreaterThan(0);
  });

  test('PU-C3 · Overview Map should show sites for a platform user', async ({ page }) => {
    test.fail(true, 'BUG-10: platform user sees SITES 0 / BUILDINGS 0');
    await page.goto('/overview-map');
    await page.waitForLoadState('domcontentloaded');
    const body = await bodyText(page);
    const sites = Number(body.match(/SITES\s+(\d+)/i)?.[1] ?? 0);
    expect(sites).toBeGreaterThan(0);
  });
});

/* ------------- Current (blocked) behaviour — reproduction ----------- */
test.describe('Platform user — Current blocked state (reproduction of BUG-10)', () => {
  test('PU-D1 · Dashboard currently renders the "No Organization Access" block', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByText(/No Organization Access|don't have any access/i).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test('PU-D2 · Asset Management currently shows a zero/empty inventory', async ({ page }) => {
    await page.goto('/asset-management');
    await page.waitForLoadState('domcontentloaded');
    await expect
      .poll(async () => bodyText(page), { timeout: 20_000 })
      .toMatch(/0 devices across 0 sites|No equipment data/i);
  });
});
