import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { SUPER_ADMIN_STORAGE_STATE } from '../playwright.config';
import { SUPER_ADMIN } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Super Admin authentication. Logs in through the UI once and persists the
 * session so the `superadmin` project can reuse it for the RBAC / IAM onboarding
 * suite (build 1.1.3_TEST).
 */
setup('authenticate as Super Admin', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(SUPER_ADMIN.email, SUPER_ADMIN.password);

  await expect(page).not.toHaveURL(/\/login/);
  const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
  expect(token, 'jwt_token should be stored after Super Admin login').toBeTruthy();
  // Confirm we really landed on the Super Admin portal.
  await expect(page.getByText(/Platform Health/i).first()).toBeVisible({ timeout: 30_000 });

  fs.mkdirSync(path.dirname(SUPER_ADMIN_STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: SUPER_ADMIN_STORAGE_STATE });
});
