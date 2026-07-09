import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { VALID_USER, INVALID_USER } from '../data/credentials';

/**
 * Authentication — Pulse v1.1.2 login page.
 * Runs on the anonymous project (no stored session). Covers positive, negative
 * and edge-case scenarios.
 */
test.describe('Auth · Login', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  /* ───────────────────────────── POSITIVE ───────────────────────────── */
  test.describe('Positive', () => {
    test('logs in with valid Organization Admin credentials', async ({ page }) => {
      await login.login(VALID_USER.email, VALID_USER.password);
      await expect(page).toHaveURL(/\/$/);
      await expect(page).toHaveTitle(/Portfolio Dashboard/i);
    });

    test('stores a JWT session token after login', async () => {
      await login.login(VALID_USER.email, VALID_USER.password);
      expect(await login.getToken(), 'jwt_token should be set').toBeTruthy();
    });

    test('renders the personalised dashboard greeting after login', async ({ page }) => {
      await login.login(VALID_USER.email, VALID_USER.password);
      await expect(page.getByRole('heading', { name: /Organization Admin/i })).toBeVisible();
    });

    test('exposes a Forgot Password link to /forget-password', async () => {
      await expect(login.forgotPasswordLink).toBeVisible();
      await expect(login.forgotPasswordLink).toHaveAttribute('href', /forget-password/);
    });
  });

  /* ───────────────────────────── NEGATIVE ───────────────────────────── */
  test.describe('Negative', () => {
    test('shows an error for a valid email with the wrong password', async () => {
      await login.attemptLogin(VALID_USER.email, INVALID_USER.password);
      await login.expectAuthError();
    });

    test('shows an error for a non-existent account', async () => {
      await login.attemptLogin(INVALID_USER.email, INVALID_USER.password);
      await login.expectAuthError();
    });

    test('does not store a token after a failed attempt', async () => {
      await login.attemptLogin(INVALID_USER.email, INVALID_USER.password);
      await login.expectAuthError();
      expect(await login.getToken()).toBeNull();
    });

    test('treats the password as case-sensitive', async () => {
      await login.attemptLogin(VALID_USER.email, VALID_USER.password.toUpperCase());
      await login.expectAuthError();
    });
  });

  /* ───────────────────────────── EDGE CASES ───────────────────────────── */
  test.describe('Edge cases', () => {
    test('blocks submission when both fields are empty (inline validation)', async ({ page }) => {
      await login.submitButton.click();
      await expect(page.getByText(/email is required/i).first()).toBeVisible();
      await expect(page.getByText(/password is required/i).first()).toBeVisible();
      await login.expectStillOnLogin();
    });

    test('blocks submission when the password is empty', async ({ page }) => {
      await login.emailInput.fill(VALID_USER.email);
      await login.submitButton.click();
      await expect(page.getByText(/password is required/i).first()).toBeVisible();
      await login.expectStillOnLogin();
    });

    test('rejects a malformed email via native validation', async () => {
      await login.fillCredentials('not-an-email', VALID_USER.password);
      await login.submitButton.click();
      const v = await login.emailValidity();
      expect(v.typeMismatch).toBe(true);
      await login.expectStillOnLogin();
    });

    test('handles SQL-injection style input without authenticating', async () => {
      await login.attemptLogin("admin' OR '1'='1", "' OR '1'='1");
      await login.expectStillOnLogin();
      expect(await login.getToken()).toBeNull();
    });

    test('handles excessively long input without breaking the page', async () => {
      await login.attemptLogin(`${'a'.repeat(300)}@example.com`, 'x'.repeat(300));
      await login.expectAuthError();
    });

    test('keeps the user on /login after reload with no session', async ({ page }) => {
      await page.reload();
      await login.expectStillOnLogin();
    });
  });
});
