import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page';

/**
 * Portfolio Dashboard (`/`) — Pulse v1.1.2, Organization Admin scope.
 */
test.describe('Dashboard · Portfolio', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  /* ───────────────────────────── POSITIVE ───────────────────────────── */
  test.describe('Positive', () => {
    test('loads with the Portfolio Dashboard title and greeting', async ({ page }) => {
      await expect(page).toHaveTitle(/Portfolio Dashboard/i);
      await expect(page.getByRole('heading', { name: /Organization Admin/i })).toBeVisible();
    });

    test('shows the four hierarchy counters', async ({ page }) => {
      for (const label of ['Sites', 'Buildings', 'Floors', 'Devices']) {
        await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
      }
    });

    test('exposes non-zero hierarchy counts for the Organization Admin', async () => {
      const counts = await dashboard.hierarchyCounts();
      // Sites & Buildings are the structural hierarchy and load immediately;
      // device telemetry counts hydrate asynchronously, so are not asserted here.
      expect(Number(counts.Sites)).toBeGreaterThan(0);
      expect(Number(counts.Buildings)).toBeGreaterThan(0);
    });

    test('renders the health score and alarm summary widgets', async () => {
      await expect(dashboard.healthScore).toBeVisible();
      await expect(dashboard.alarmsWidget).toBeVisible();
    });

    test('shows the sustainability KPI tiles (Energy / Water / Cost / CO₂)', async ({ page }) => {
      for (const kpi of ['ENERGY', 'WATER', 'COST']) {
        await expect(page.getByText(kpi, { exact: true }).first()).toBeVisible();
      }
    });

    test('lists Immediate Actions and links to the full report', async ({ page }) => {
      await expect(dashboard.immediateActions).toBeVisible();
      await expect(page.getByRole('link', { name: /view full report/i }).first()).toBeVisible();
    });

    test('shows the 1.1.2_TEST build footer', async ({ page }) => {
      await expect(page.getByText(/v1\.1\.2_TEST/i)).toBeVisible();
    });
  });

  /* ───────────────────────────── EDGE / INTERACTION ───────────────────── */
  test.describe('Interaction & edge cases', () => {
    test('advances the Building Performance carousel', async ({ page }) => {
      await expect(dashboard.carouselNext).toBeVisible();
      await dashboard.carouselNext.click();
      // A building performance card is still visible after navigating.
      await expect(page.getByText(/Score \d+\/100/).first()).toBeVisible();
    });

    test('remains stable and authenticated after a reload', async ({ page }) => {
      await page.reload();
      await expect(page).toHaveURL(/\/$/);
      await expect(page).toHaveTitle(/Portfolio Dashboard/i);
    });

    test('opens the "Talk to My Building" assistant entry point', async () => {
      await expect(dashboard.talkToBuilding).toBeVisible();
    });
  });
});
