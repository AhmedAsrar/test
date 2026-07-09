import { Page, expect } from '@playwright/test';

/**
 * Dark Mode toggle — Pulse v1.1.2.
 *
 * A global icon button in the sidebar rail (moon in light mode, sun in dark mode)
 * that flips the whole app between the Light and Dark palettes. The choice is
 * persisted in `localStorage.theme` (`"light"` | `"dark"`) and reflected on the
 * root element (`<html class="light|dark">`). It is not a route — it's available
 * on every page — so this helper operates on whatever page is loaded.
 *
 * The toggle button is icon-only with no accessible name, so it is located by its
 * moon/sun SVG within the left rail via an in-page evaluate.
 */
export class DarkModeToggle {
  constructor(readonly page: Page) {}

  /** The root theme class: "light" or "dark". */
  async themeClass(): Promise<string> {
    return this.page.evaluate(() => document.documentElement.className.trim());
  }

  /** The persisted mode from localStorage.theme. */
  async storedTheme(): Promise<string | null> {
    return this.page.evaluate(() => localStorage.getItem('theme'));
  }

  async isDark(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.classList.contains('dark'));
  }

  async bodyBackground(): Promise<string> {
    return this.page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  }

  /** Click the moon/sun toggle in the sidebar rail. */
  async toggle(): Promise<void> {
    const clicked = await this.page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => {
        const r = b.getBoundingClientRect();
        if (r.left > 80 || r.width === 0) return false;
        const paths = [...b.querySelectorAll('path')].map((p) => p.getAttribute('d') || '');
        const isMoon = paths.some((d) => d.startsWith('M20.985') || /a9 9 0 1 1-9\.47/.test(d));
        const isSun = !!b.querySelector('circle') && b.querySelectorAll('path,line').length >= 6;
        return isMoon || isSun;
      });
      (btn as HTMLElement | undefined)?.click();
      return !!btn;
    });
    if (!clicked) throw new Error('Dark-mode toggle button not found in the sidebar rail');
    await this.page.waitForTimeout(600);
  }

  /** Force a specific mode, no-op if already there. */
  async setMode(mode: 'light' | 'dark'): Promise<void> {
    if ((await this.themeClass()).includes(mode)) return;
    await this.toggle();
    await expect.poll(async () => this.themeClass(), { timeout: 5_000 }).toContain(mode);
  }
}
