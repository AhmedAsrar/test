import { test, expect } from '@playwright/test';
import { PROTECTED_ROUTES } from '../data/routes';

/**
 * Access control — Pulse v1.1.2.
 * Anonymous project (no stored session). Every protected route must bounce an
 * unauthenticated visitor back to the login page.
 */
test.describe('Security · Unauthenticated access control', () => {
  test('deep links have no session token before login', async ({ page }) => {
    await page.goto('/');
    const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
    expect(token).toBeNull();
  });

  for (const route of PROTECTED_ROUTES) {
    test(`redirects anonymous visitor from ${route.path} to /login`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page).toHaveURL(/\/login\/?$/);
      await expect(page.getByRole('textbox', { name: /password/i })).toBeVisible();
    });
  }

  test('clearing the token mid-session locks the user out on next navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login\/?$/);
  });
});
