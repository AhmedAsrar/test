import { expect, Locator, Page } from '@playwright/test';
import { ROUTES } from '../data/routes';

/**
 * Login page object for Pulse v1.1.2.
 * Form: email textbox (placeholder you@company.com), password textbox with a
 * show/hide toggle, "Sign In" submit button and a "Forgot Password?" link.
 */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(readonly page: Page) {
    this.emailInput = page.getByRole('textbox', { name: /email/i });
    this.passwordInput = page.getByRole('textbox', { name: /password/i });
    this.submitButton = page.getByRole('button', { name: /sign in/i });
    this.forgotPasswordLink = page.getByRole('link', { name: /forgot password/i });
  }

  async goto(): Promise<void> {
    await this.page.goto(ROUTES.login.path);
    await expect(this.emailInput).toBeVisible();
  }

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async attemptLogin(email: string, password: string): Promise<void> {
    await this.fillCredentials(email, password);
    await this.submitButton.click();
  }

  /** Login and wait until we have left the login page. */
  async login(email: string, password: string): Promise<void> {
    await this.attemptLogin(email, password);
    await this.page.waitForURL((url) => !/\/login\/?$/.test(url.pathname), { timeout: 30_000 });
  }

  async expectStillOnLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login\/?$/);
    await expect(this.passwordInput).toBeVisible();
  }

  async expectAuthError(): Promise<void> {
    await expect(this.page.getByText(/invalid email or password/i).first()).toBeVisible();
    await expect(this.page).toHaveURL(/\/login\/?$/);
  }

  async getToken(): Promise<string | null> {
    return this.page.evaluate(() => localStorage.getItem('jwt_token'));
  }

  async emailValidity() {
    return this.emailInput.evaluate((el: HTMLInputElement) => ({
      valid: el.validity.valid,
      valueMissing: el.validity.valueMissing,
      typeMismatch: el.validity.typeMismatch,
    }));
  }

  async passwordValidity() {
    return this.passwordInput.evaluate((el: HTMLInputElement) => ({
      valid: el.validity.valid,
      valueMissing: el.validity.valueMissing,
    }));
  }

  /* ── Branding / shell ── */
  heroHeadline(): Locator {
    return this.page.getByText(/Unified Building Operations Platform/i).first();
  }

  featureItem(name: RegExp): Locator {
    return this.page.getByText(name).first();
  }

  welcomeHeading(): Locator {
    return this.page.getByText(/Welcome back/i).first();
  }

  encryptionNote(): Locator {
    return this.page.getByText(/enterprise-grade encryption/i).first();
  }

  /* ── Password show/hide toggle ── */
  /** The eye / eye-off toggle beside the password field (a clickable icon). */
  passwordToggle(): Locator {
    return this.page.locator('svg.lucide-eye-off, svg.lucide-eye').first();
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.passwordToggle().click();
  }

  /** The `type` attribute of the password field (email is input[0], password input[1]). */
  async passwordFieldType(): Promise<string> {
    return this.page.evaluate(() => (document.querySelectorAll('input')[1] as HTMLInputElement)?.type ?? '');
  }
}
