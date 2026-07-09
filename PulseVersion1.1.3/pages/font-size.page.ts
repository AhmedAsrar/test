import { Locator, Page, expect } from '@playwright/test';

/**
 * Font-size control ("A —●— A") — Pulse v1.1.2.
 *
 * A global control in the sidebar rail: a native `<input type="range">`
 * (min **80**, max **150**, step **10**, default **100**) flanked by a small and
 * a large "A". It scales the whole app by setting the root font-size to
 * `16px × scale/100` (Larger 150 → 24px, Smaller 80 → 12.8px). The chosen scale
 * is persisted to `localStorage.pulse-theme-preset` (`state.fontScale`).
 *
 * The slider is only rendered when the rail is **expanded**, so `open()` hovers
 * the rail first. It is not a route — it's available on every page.
 */
export class FontSizeControl {
  constructor(readonly page: Page) {}

  slider(): Locator {
    return this.page.locator('input[type="range"]').first();
  }

  /** Hover the rail so the expanded font slider is rendered. */
  async open(): Promise<void> {
    await this.page.getByText('text_fields').first().hover();
    await expect(this.slider()).toBeVisible({ timeout: 10_000 });
  }

  /** The persisted font scale from the theme store (default 100). */
  async scale(): Promise<number> {
    return this.page.evaluate(() => {
      try {
        return JSON.parse(localStorage.getItem('pulse-theme-preset') || '{}')?.state?.fontScale ?? -1;
      } catch {
        return -1;
      }
    });
  }

  /** Root <html> font-size in px (e.g. "16px"). */
  async rootFontPx(): Promise<number> {
    return this.page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  }

  /** Set the slider to a value (native range + input/change events → theme store). */
  async setScale(value: number): Promise<void> {
    await this.slider().evaluate((el, v) => {
      const input = el as HTMLInputElement;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, String(v));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
    await this.page.waitForTimeout(500);
  }

  /** Reset to the default scale (best-effort; contexts are isolated anyway). */
  async reset(): Promise<void> {
    await this.page.evaluate(() => {
      try {
        const raw = JSON.parse(localStorage.getItem('pulse-theme-preset') || '{}');
        if (raw?.state) {
          raw.state.fontScale = 100;
          localStorage.setItem('pulse-theme-preset', JSON.stringify(raw));
        }
      } catch {
        /* ignore */
      }
    });
  }
}
