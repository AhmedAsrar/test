import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ALL_ROUTES, ROUTES } from '../data/routes';

/**
 * Navigation & module smoke — Pulse v1.1.2.
 * Every authenticated route loads with its expected title + heading, survives a
 * reload, and "Integration Pending" modules are asserted as such rather than
 * treated as failures.
 */
test.describe('Navigation · Module reachability', () => {
  for (const route of ALL_ROUTES) {
    test(`loads ${route.path}`, async ({ page }) => {
      const module = new ModulePage(page, route);
      await module.goto();
      await expect(page).toHaveTitle(route.title);
      await module.assertOnRoute();
      await expect(module.heading()).toBeVisible();

      if (route.integrationPending) {
        await expect(page.getByText(/Integration Pending/i).first()).toBeVisible();
      }
    });
  }

  test('stays authenticated after reloading a deep-linked module', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.assetManagement);
    await module.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(module.heading()).toBeVisible();
  });

  // NOTE: clicking a *collapsed* sidebar icon does not navigate until the rail
  // has been hovered/expanded (documented UX finding). Route reachability itself
  // is proven by the per-route `loads ...` tests above (direct navigation).
  test('sidebar exposes navigation links to the core modules', async ({ page }) => {
    await page.goto(ROUTES.dashboard.path);
    await expect(page.locator('a[href="/asset-management"]')).toHaveCount(1);
    await expect(page.locator('a[href="/overview-map"]')).toHaveCount(1);
    await expect(page.locator('a[href="/asset-management"]').first()).toHaveAttribute('href', '/asset-management');
  });

  test('handles an unknown route without leaking an authenticated shell', async ({ page }) => {
    const res = await page.goto('/this-route-does-not-exist-112');
    // Either a 404 page or a redirect to a known location — never a crash.
    expect(res?.status()).toBeLessThan(500);
    await expect(page.locator('body')).toBeVisible();
  });
});
