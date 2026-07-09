import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Settings › Theme Colors (`/settings/theme-settings`) — Pulse v1.1.2.
 *
 * Brand-colour customiser. A **Light Mode / Dark Mode** tab pair selects which
 * palette is being edited; each colour token (brand, Typography, Severity Badges)
 * is an expandable row exposing a native colour swatch plus a `#hex or rgba(...)`
 * text field. Import / Export / Reset All sit top-right; Preview Dashboard opens
 * a themed preview modal and **Save & Apply** persists the palette
 * (`localStorage: pulse-theme-preset`).
 *
 * NOTE: helpers here never call Save & Apply — the deep pass is non-persisting so
 * it cannot alter the shared environment's theme.
 */
export class ThemeSettingsPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.themeSettings);
  }

  header(): Locator {
    return this.page.getByRole('heading', { name: /Theme Colors/i }).first();
  }

  subtitle(): Locator {
    return this.page.getByText(/Customize your brand colors/i).first();
  }

  modeTab(mode: 'Light Mode' | 'Dark Mode'): Locator {
    return this.page.getByRole('button', { name: mode, exact: true }).first();
  }

  editingBanner(): Locator {
    return this.page.getByText(/Editing (Light|Dark) Mode Colors/i).first();
  }

  importButton(): Locator {
    return this.page.getByRole('button', { name: /^Import$/i });
  }

  exportButton(): Locator {
    return this.page.getByRole('button', { name: /^Export$/i });
  }

  resetAllButton(): Locator {
    return this.page.getByRole('button', { name: /Reset All/i });
  }

  previewButton(): Locator {
    return this.page.getByRole('button', { name: /Preview Dashboard/i });
  }

  saveButton(): Locator {
    return this.page.getByRole('button', { name: /Save & Apply/i });
  }

  sectionHeading(name: RegExp): Locator {
    return this.page.getByText(name).filter({ visible: true }).first();
  }

  /** Switch which palette is edited; returns after the banner updates. */
  async switchMode(mode: 'Light Mode' | 'Dark Mode'): Promise<void> {
    await this.modeTab(mode).click();
    await this.page.waitForTimeout(800);
  }

  /** Expand a colour row by its visible label (e.g. "Background", "Primary (BG)"). */
  async expandRow(label: string): Promise<void> {
    await this.page.evaluate((name) => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => (b as HTMLElement).offsetParent !== null && (b.textContent || '').replace(/\s+/g, ' ').includes(name),
      );
      (btn as HTMLElement | undefined)?.click();
    }, label);
    await this.page.waitForTimeout(500);
  }

  /** The first visible hex text field. */
  hexInput(): Locator {
    return this.page.locator('input[type="text"][placeholder*="hex" i]').first();
  }

  /** Read the value of the first hex field / colour swatch. */
  async firstHexValue(): Promise<string> {
    return this.page.evaluate(
      () => (document.querySelector('input[type="text"][placeholder*="hex" i]') as HTMLInputElement | null)?.value ?? '',
    );
  }

  async firstSwatchValue(): Promise<string> {
    return this.page.evaluate(
      () => (document.querySelector('input[type="color"]') as HTMLInputElement | null)?.value ?? '',
    );
  }

  /** Set the first hex field (React-controlled) without saving. */
  async setFirstHex(value: string): Promise<void> {
    await this.page.evaluate((v) => {
      const input = document.querySelector('input[type="text"][placeholder*="hex" i]') as HTMLInputElement | null;
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
    }, value);
    await this.page.waitForTimeout(500);
  }

  /** The persisted theme preset id from localStorage (should be "default"). */
  async activePresetId(): Promise<string> {
    return this.page.evaluate(() => {
      try {
        return JSON.parse(localStorage.getItem('pulse-theme-preset') || '{}')?.state?.activePresetId ?? '';
      } catch {
        return '';
      }
    });
  }

  async assertReady(): Promise<void> {
    await expect(this.page).toHaveTitle(ROUTES.themeSettings.title);
    await expect(this.header()).toBeVisible({ timeout: 30_000 });
  }
}
