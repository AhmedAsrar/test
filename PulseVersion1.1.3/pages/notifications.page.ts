import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Notifications (`/notifications`) — Pulse v1.1.2.
 *
 * Opened from the sidebar bell. In the 1.1.2 build this route renders only a
 * bare **"Work in Progress...."** placeholder — the notifications feature (list,
 * mark-as-read, preferences) is not yet implemented. This page object therefore
 * only validates the placeholder + shell.
 */
export class NotificationsPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.notifications);
  }

  placeholder(): Locator {
    return this.page.getByText(/Work in Progress/i).first();
  }

  async assertReady(): Promise<void> {
    await expect(this.placeholder()).toBeVisible({ timeout: 30_000 });
  }
}
