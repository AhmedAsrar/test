import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { MARINA_STORAGE_STATE } from '../playwright.config';
import { MARINA_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Scoped Marina authentication. Logs in through the UI as the platform-tier
 * Facility Manager ("QA Retest"), whose scope is restricted to the ALEC Marina
 * Plaza site, and persists the session for the `marina` project.
 */
setup('authenticate as scoped Marina user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(MARINA_USER.email, MARINA_USER.password);

  await expect(page).not.toHaveURL(/\/login/);
  const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
  expect(token, 'jwt_token should be stored after Marina login').toBeTruthy();

  await expect(page.getByText(/Good (morning|afternoon|evening), QA Retest/i).first()).toBeVisible({
    timeout: 30_000,
  });

  fs.mkdirSync(path.dirname(MARINA_STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: MARINA_STORAGE_STATE });
});
