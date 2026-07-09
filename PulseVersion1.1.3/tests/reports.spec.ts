import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * Reports · AI Performance Report (`/reports`) — Pulse v1.1.2.
 */
test.describe('Reports · AI Performance Report', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.reports);
    await module.goto();
  });

  test('loads the AI Performance Report', async () => {
    await module.assertLoaded();
  });

  test('shows a building-level score and generation timestamp', async ({ page }) => {
    await expect(page.getByText(/SCORE/i).first()).toBeVisible();
    await expect(page.getByText(/Generated On/i).first()).toBeVisible();
  });

  test('renders the numbered report sections', async ({ page }) => {
    await expect(page.getByText('Briefing', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Action priority', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/Chapter 01/i).first()).toBeVisible();
  });

  test('is reachable from the dashboard "view full report" link', async ({ page }) => {
    await page.goto(ROUTES.dashboard.path);
    await page.getByRole('link', { name: /view full report/i }).first().click();
    await expect(page).toHaveURL(/\/reports\/?$/);
    await expect(module.heading()).toBeVisible();
  });

  test('remains stable after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(module.heading()).toBeVisible();
  });
});
