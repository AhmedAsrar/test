import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PLATFORM_STORAGE_STATE } from '../playwright.config';
import { PLATFORM_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';

/**
 * Platform-tier authentication. Logs in through the UI as the platform user
 * ("QA Test", role QA Platform Tester) once and persists the session so the
 * `platform` project can reuse it to verify global (all-org) access.
 */
setup('authenticate as platform-tier user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(PLATFORM_USER.email, PLATFORM_USER.password);

  await expect(page).not.toHaveURL(/\/login/);
  const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
  expect(token, 'jwt_token should be stored after platform login').toBeTruthy();

  fs.mkdirSync(path.dirname(PLATFORM_STORAGE_STATE), { recursive: true });
  await page.context().storageState({ path: PLATFORM_STORAGE_STATE });
});
