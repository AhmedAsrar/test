import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { VALID_USER } from '../data/credentials';

/**
 * Login page — deep shell / interaction pass (Pulse v1.1.2).
 *
 * Complements `login.anon.spec.ts` (which covers the auth positive/negative/edge
 * cases). This suite covers the page **shell/branding**, the **password
 * show/hide toggle**, **Enter-to-submit**, and **Forgot Password** navigation.
 * Runs on the anonymous project (no stored session).
 */
test.describe('Login · Page shell & branding', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('has the correct title and URL', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| Login/i);
    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test('shows the brand hero panel with headline and tagline', async ({ page }) => {
    await expect(login.heroHeadline()).toBeVisible();
    await expect(page.getByText(/Buildings that learn\. Spaces that adapt\./i)).toBeVisible();
  });

  test('lists the five product feature highlights', async () => {
    for (const feature of [
      /AI-Powered Energy Optimization/i,
      /Unified Building Dashboard/i,
      /Enterprise Security & Compliance/i,
      /Talk to Your Building/i,
      /Digital Twin/i,
    ]) {
      await expect(login.featureItem(feature)).toBeVisible();
    }
  });

  test('shows the sign-in card with labels, inputs and encryption note', async ({ page }) => {
    await expect(login.welcomeHeading()).toBeVisible();
    await expect(page.getByText(/Sign in to your account to continue/i)).toBeVisible();
    await expect(page.getByText(/Email address/i)).toBeVisible();
    await expect(login.emailInput).toHaveAttribute('type', 'email');
    await expect(login.emailInput).toHaveAttribute('placeholder', /you@company\.com/i);
    await expect(login.submitButton).toBeVisible();
    await expect(login.forgotPasswordLink).toBeVisible();
    await expect(login.encryptionNote()).toBeVisible();
  });

  test('shows the copyright footer', async ({ page }) => {
    await expect(page.getByText(/©\s*2026 Pulse\. All rights reserved\./i)).toBeVisible();
  });
});

test.describe('Login · Password show/hide toggle', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
    await login.passwordInput.fill('Secret123');
  });

  test('password is masked by default', async () => {
    expect(await login.passwordFieldType()).toBe('password');
  });

  test('the eye toggle reveals and re-hides the password', async () => {
    await login.togglePasswordVisibility();
    expect(await login.passwordFieldType()).toBe('text');
    await login.togglePasswordVisibility();
    expect(await login.passwordFieldType()).toBe('password');
  });
});

test.describe('Login · Submission shortcuts & navigation', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('pressing Enter submits the form (inline validation fires)', async ({ page }) => {
    await login.emailInput.fill(VALID_USER.email);
    await login.passwordInput.press('Enter');
    await expect(page.getByText(/password is required/i).first()).toBeVisible();
    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test('Forgot Password navigates to the reset page', async ({ page }) => {
    await login.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/forget-password\/?$/);
    await expect(page).toHaveTitle(/Forget Password/i);
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test('the reset page links back to Sign In', async ({ page }) => {
    await login.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/forget-password\/?$/);
    await page.getByRole('link', { name: /sign in/i }).first().click();
    await expect(page).toHaveURL(/\/login\/?$/);
  });
});
