import { Page, expect } from '@playwright/test';

/**
 * Logout control — Pulse v1.1.2.
 *
 * The "Logout" item at the bottom of the sidebar rail (a log-out arrow icon when
 * collapsed, labelled "Logout" when expanded). It is a **direct** action — no
 * confirmation dialog — that clears all auth tokens from `localStorage`
 * (`jwt_token`, `refresh_token`, `tb_jwt_token` + expirations) and redirects to
 * `/login`. Non-auth UI preferences (theme, font scale, org) are retained.
 */
export class LogoutControl {
  constructor(readonly page: Page) {}

  /** Whether a session token is present. */
  async isLoggedIn(): Promise<boolean> {
    return this.page.evaluate(() => !!localStorage.getItem('jwt_token'));
  }

  /** All remaining auth-related localStorage keys. */
  async authKeys(): Promise<string[]> {
    return this.page.evaluate(() => Object.keys(localStorage).filter((k) => /jwt|token|refresh|auth/i.test(k)));
  }

  /** Click the sidebar Logout control (icon-only; located by its log-out SVG). */
  async logout(): Promise<void> {
    const clicked = await this.page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => {
        if (b.getBoundingClientRect().left > 80) return false;
        return [...b.querySelectorAll('path,polyline,line')].some((p) => {
          const d = p.getAttribute('d') || '';
          return /m16 17 5-5-5-5|M9 21H5|M16 17l5-5-5-5/i.test(d);
        });
      });
      (btn as HTMLElement | undefined)?.click();
      return !!btn;
    });
    if (!clicked) throw new Error('Logout control not found in the sidebar rail');
    await this.page.waitForURL(/\/login/, { timeout: 15_000 });
  }
}
