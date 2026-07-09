import { test, expect } from '@playwright/test';
import { LogoutControl } from '../pages/logout.page';
import { ROUTES } from '../data/routes';

/**
 * Logout — deep functional pass (Pulse v1.1.2).
 *
 * The sidebar Logout control ends the session: it clears the auth tokens and
 * redirects to `/login`, after which protected routes are no longer reachable.
 * Tests run in the isolated `authenticated` context (storageState), so logging
 * out here does not affect other tests.
 */

test.describe('Logout', () => {
  let logout: LogoutControl;

  test.beforeEach(async ({ page }) => {
    logout = new LogoutControl(page);
    await page.goto(ROUTES.dashboard.path);
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/i })).toBeVisible({ timeout: 30_000 });
    expect(await logout.isLoggedIn()).toBe(true);
  });

  test('logging out redirects to the login page', async ({ page }) => {
    await logout.logout();
    await expect(page).toHaveURL(/\/login/);
    await expect(page).toHaveTitle(/Pulse \| Login/i);
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('logging out clears the auth tokens', async ({ page }) => {
    await logout.logout();
    expect(await logout.isLoggedIn()).toBe(false);
    expect(await page.evaluate(() => localStorage.getItem('refresh_token'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('tb_jwt_token'))).toBeNull();
    expect(await logout.authKeys()).toEqual([]);
  });

  test('a protected route is not reachable after logout (session ended)', async ({ page }) => {
    await logout.logout();
    await page.goto(ROUTES.assetManagement.path);
    await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
  });

  test('the back button does not restore an authenticated view after logout (edge)', async ({ page }) => {
    await logout.logout();
    await page.goBack();
    await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('non-auth UI preferences survive logout (theme preset retained)', async ({ page }) => {
    await logout.logout();
    // UI-only prefs are not part of the session and remain in localStorage
    expect(await page.evaluate(() => localStorage.getItem('pulse-theme-preset'))).not.toBeNull();
  });
});
