import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { TENANT_STORAGE_STATE } from '../playwright.config';
import { TENANT_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Scoped Tenant authentication. Logs in through the UI as the restricted
 * Organization Admin ("Test QA") once and persists the session so the `tenant`
 * project can reuse it to verify hierarchy + device-type scope enforcement.
 */
setup('authenticate as scoped Tenant user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(TENANT_USER.email, TENANT_USER.password);

  await expect(page).not.toHaveURL(/\/login/);
  const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
  expect(token, 'jwt_token should be stored after tenant login').toBeTruthy();

  // The scoped tenant lands on the Portfolio Dashboard greeting.
  await expect(page.getByText(/Good (morning|afternoon|evening), Test QA/i).first()).toBeVisible({
    timeout: 30_000,
  });

  fs.mkdirSync(path.dirname(TENANT_STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: TENANT_STORAGE_STATE });
});
