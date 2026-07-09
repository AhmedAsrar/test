import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Org Overview (`/org-overview`) — Pulse v1.1.2.
 *
 * The organization-scoped analytics landing page (reached by clicking the "ALEC"
 * root breadcrumb). Offers Live / Historical / Analytics views, an org IEQ gauge,
 * sustainability totals, a site listing, an active-alarms panel and a site map.
 */
export class OrgOverviewPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.orgOverview);
  }

  scopeBadge(): Locator {
    return this.page.getByText(/^Organization$/i).filter({ visible: true }).first();
  }

  section(re: RegExp): Locator {
    return this.page.getByText(re).filter({ visible: true }).first();
  }

  modeTab(mode: 'Live' | 'Historical' | 'Analytics'): Locator {
    return this.page.getByRole('button', { name: mode, exact: true }).first();
  }

  /** Switch view mode via a DOM-dispatched click (animated tab bar). */
  async switchMode(mode: 'Live' | 'Historical' | 'Analytics'): Promise<void> {
    await this.page.evaluate((name) => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => (b as HTMLElement).offsetParent !== null && new RegExp(`^${name}$`).test(b.textContent?.trim() || ''),
      );
      (btn as HTMLElement | undefined)?.click();
    }, mode);
  }

  /** Open a site from the SITE LISTING panel. */
  async openSite(name: string): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate((site) => {
            const arrows = [...document.querySelectorAll('*')].filter(
              (e) => e.children.length === 0 && /arrow_outward/.test(e.textContent || '') && (e as HTMLElement).offsetParent !== null,
            );
            for (const a of arrows) {
              let c: Element | null = a;
              for (let i = 0; i < 8 && c; i++) {
                c = c.parentElement;
                if (c && c.textContent?.includes(site) && (c.textContent || '').length < 220) {
                  c.setAttribute('data-test-site', '1');
                  return true;
                }
              }
            }
            return false;
          }, name),
        { timeout: 25_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-site="1"]').evaluate((el) => (el as HTMLElement).click());
  }
}
