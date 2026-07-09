import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { STORAGE_STATE } from '../playwright.config';
import { VALID_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Global authentication. Logs in through the UI once and persists the resulting
 * localStorage session (jwt_token / refresh_token / pulse-* scope keys) so the
 * authenticated project can reuse it instead of logging in per test.
 */
setup('authenticate as Organization Admin', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(VALID_USER.email, VALID_USER.password);

  // Landed on the Portfolio Dashboard and a JWT is present.
  await expect(page).toHaveURL(/\/$|\/(?!login)/);
  const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
  expect(token, 'jwt_token should be stored after login').toBeTruthy();

  fs.mkdirSync(path.dirname(STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: STORAGE_STATE });
});
