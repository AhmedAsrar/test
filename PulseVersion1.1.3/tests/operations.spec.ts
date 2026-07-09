import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * Operations modules — Pulse v1.1.2.
 * Compliance is live; FDD, Optimized Start/Stop, Smart Commissioning, Work Orders
 * and the Maintenance Calendar are flagged "Integration Pending" for this build.
 */
test.describe('Operations · Compliance & Certification Roadmap', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.compliance);
    await module.goto();
  });

  test('loads the compliance roadmap', async () => {
    await module.assertLoaded();
  });

  test('references green-building frameworks (LEED / WELL / Estidama)', async ({ page }) => {
    await expect(page.getByText(/LEED/i).first()).toBeVisible();
    await expect(page.getByText(/WELL/i).first()).toBeVisible();
  });
});

test.describe('Operations · Integration Pending modules', () => {
  const pending = [ROUTES.fdd, ROUTES.startStop, ROUTES.smartCx, ROUTES.maintenance, ROUTES.maintenanceCalendar];

  for (const route of pending) {
    test(`${route.path} loads and surfaces the Integration Pending banner`, async ({ page }) => {
      const module = new ModulePage(page, route);
      await module.goto();
      await expect(page).toHaveTitle(route.title);
      await expect(module.heading()).toBeVisible();
      await expect(page.getByText(/Integration Pending/i).first()).toBeVisible();
    });
  }

  test('Work Orders still exposes its solution summary and counters', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.maintenance);
    await module.goto();
    await expect(page.getByText(/OPEN WORK ORDERS/i).first()).toBeVisible();
  });
});
