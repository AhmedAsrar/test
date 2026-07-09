import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * Asset Management (`/asset-management`) — Pulse v1.1.2, Organization Admin.
 */
test.describe('Asset Management', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.assetManagement);
    await module.goto();
  });

  /* ───────────────────────────── POSITIVE ───────────────────────────── */
  test('loads with the Asset Management heading', async () => {
    await module.assertLoaded();
  });

  test('reflects the Organization resource scope', async ({ page }) => {
    await expect(page.getByText(/ORGANIZATION/i).first()).toBeVisible();
  });

  test('shows the fleet hierarchy counters (Sites / Buildings)', async ({ page }) => {
    await expect(page.getByText('Sites', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Buildings', { exact: true }).first()).toBeVisible();
  });

  test('renders the BMS equipment section', async ({ page }) => {
    await expect(page.getByText(/BMS EQUIPMENT|Building Management Systems/i).first()).toBeVisible();
  });

  test('lists buildings the admin can drill into', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /ALEMCO Head Office/i })).toBeVisible();
  });

  /* ───────────────────────────── EDGE ───────────────────────────── */
  test('remains on scope after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await module.assertLoaded();
  });
});
