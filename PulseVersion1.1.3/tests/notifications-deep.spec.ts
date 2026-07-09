import { test, expect } from '@playwright/test';
import { NotificationsPage } from '../pages/notifications.page';
import { ROUTES } from '../data/routes';

/**
 * Notifications (`/notifications`) — deep functional pass (Pulse v1.1.2).
 *
 * Opened from the sidebar bell. In the 1.1.2 build the route renders only a bare
 * **"Work in Progress...."** placeholder, so the "deep" pass necessarily covers
 * the placeholder shell, routing, reload stability and (via the anon sweep) route
 * protection. The absence of any notifications UI is captured as a finding.
 *
 * NOTE: unauthenticated redirect to /login is covered by
 * `access-control.anon.spec.ts` (PROTECTED_ROUTES now includes /notifications).
 */

test.describe('Notifications · Work-in-progress placeholder', () => {
  let notifications: NotificationsPage;

  test.beforeEach(async ({ page }) => {
    notifications = new NotificationsPage(page);
    await notifications.goto();
  });

  test('loads the /notifications route', async ({ page }) => {
    await notifications.assertReady();
    await expect(page).toHaveURL(/\/notifications\/?$/);
  });

  test('shows the "Work in Progress" placeholder as the primary heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Work in Progress/i }).first()).toBeVisible({ timeout: 30_000 });
  });

  test('exposes no notifications UI yet (no list / actions / filters)', async ({ page }) => {
    await notifications.assertReady();
    const main = page.locator('main');
    // The placeholder page has no notification rows, no mark-as-read / clear actions.
    await expect(main.getByRole('button')).toHaveCount(0);
    await expect(main.getByText(/mark all as read|no new notifications|unread|clear all/i)).toHaveCount(0);
  });

  test('renders the app footer build tag', async ({ page }) => {
    await notifications.assertReady();
    await expect(page.getByText(/v1\.1\.2_TEST/i).first()).toBeVisible();
  });

  test('survives a reload and stays authenticated (edge)', async ({ page }) => {
    await notifications.assertReady();
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(notifications.placeholder()).toBeVisible({ timeout: 30_000 });
  });

  test('is reachable by direct deep-link', async ({ page }) => {
    await page.goto(ROUTES.notifications.path);
    await expect(notifications.placeholder()).toBeVisible({ timeout: 30_000 });
  });
});
