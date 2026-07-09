import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * Overview Map (`/overview-map`) — Pulse v1.1.2, Organization Admin.
 */
test.describe('Overview Map', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.overviewMap);
    await module.goto();
  });

  test('loads with the ALEC organization title', async ({ page }) => {
    await expect(page).toHaveTitle(ROUTES.overviewMap.title);
    await module.assertOnRoute();
  });

  test('shows portfolio consumption totals and hierarchy counts', async ({ page }) => {
    await expect(page.getByText(/TOTAL ENERGY CONSUMPTION/i).first()).toBeVisible();
    await expect(page.getByText(/kWh/i).first()).toBeVisible();
    await expect(page.getByText(/ROOMS/i).first()).toBeVisible();
  });

  test('exposes the sustainability metric tiles (Water / Cost / CO₂)', async ({ page }) => {
    await expect(page.getByText(/TOTAL WATER CONSUMPTION/i).first()).toBeVisible();
    await expect(page.getByText(/TOTAL COST/i).first()).toBeVisible();
    await expect(page.getByText(/CO₂ EMISSIONS LEVEL/i).first()).toBeVisible();
  });

  test('offers a 2D / 3D view toggle', async ({ page }) => {
    await expect(page.getByText(/^2D$|^3D$/).first()).toBeVisible();
  });

  test('stays authenticated after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await module.assertOnRoute();
  });
});
