import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Settings › Profile (`/settings/profile`) — Pulse v1.1.2.
 *
 * A read-only account page. Left column: an avatar/name header with status
 * badges and an **ACCOUNT DETAILS** card (Email, Role, Access Level,
 * Organization, Last Login, Member Since). Right column: a **RECENT ACTIVITY**
 * feed rendered inside its own independently-scrollable container
 * (`max-h-[420px]`, `overflow-y-auto`) holding the most-recent activity entries.
 */
export class ProfilePage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.profile);
  }

  header(): Locator {
    return this.page.getByRole('heading', { name: /Organization Admin/i }).first();
  }

  email(): Locator {
    return this.page.getByText(/orgadmintest@alt-pulse\.com/i).first();
  }

  accountDetails(): Locator {
    return this.page.getByText(/ACCOUNT DETAILS/i).first();
  }

  /** A field label inside the Account Details card. */
  detailLabel(label: RegExp): Locator {
    return this.page.getByText(label).filter({ visible: true }).first();
  }

  badge(name: RegExp): Locator {
    return this.page.getByText(name).filter({ visible: true }).first();
  }

  recentActivityHeading(): Locator {
    return this.page.getByText(/RECENT ACTIVITY/i).first();
  }

  /** The independently-scrollable Recent Activity container. */
  activityPanel(): Locator {
    return this.page.locator('div.overflow-y-auto.max-h-\\[420px\\]').first();
  }

  /** Number of activity rows currently rendered (by "… ago" timestamps). */
  async activityCount(): Promise<number> {
    return this.page.evaluate(() => (document.body.innerText.match(/\d+\s*(?:d|h|m|min)\s*ago/gi) || []).length);
  }

  /** Scroll metrics of the Recent Activity panel. */
  async activityScroll(): Promise<{ scrollTop: number; scrollHeight: number; clientHeight: number; pageScrollY: number }> {
    return this.page.evaluate(() => {
      const panel = [...document.querySelectorAll('div')].find(
        (e) => /overflow-y-auto/.test(e.className || '') && /420px/.test(getComputedStyle(e).maxHeight) && e.scrollHeight > e.clientHeight + 4,
      );
      return {
        scrollTop: panel ? panel.scrollTop : -1,
        scrollHeight: panel ? panel.scrollHeight : -1,
        clientHeight: panel ? panel.clientHeight : -1,
        pageScrollY: window.scrollY,
      };
    });
  }

  /** Scroll the Recent Activity panel to a fraction of its height (0..1). */
  async scrollActivity(fraction: number): Promise<void> {
    await this.page.evaluate((f) => {
      const panel = [...document.querySelectorAll('div')].find(
        (e) => /overflow-y-auto/.test(e.className || '') && /420px/.test(getComputedStyle(e).maxHeight) && e.scrollHeight > e.clientHeight + 4,
      );
      if (panel) panel.scrollTop = Math.round((panel.scrollHeight - panel.clientHeight) * f);
    }, fraction);
    await this.page.waitForTimeout(500);
  }

  async assertReady(): Promise<void> {
    await expect(this.page).toHaveTitle(ROUTES.profile.title);
    await expect(this.header()).toBeVisible({ timeout: 30_000 });
    await expect(this.accountDetails()).toBeVisible();
  }
}
