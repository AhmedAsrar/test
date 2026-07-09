import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * AI Reports — AI Performance Report (`/reports`) — Pulse v1.1.2.
 *
 * A scrollable, chaptered AI-authored report (01 Briefing … 07 Data quality) for
 * a Building or Floor, with a top-right scope selector (Sites / Buildings).
 *
 * Known limitation (BUG-1): the selector has no "Organizations" tab, so the
 * report is fixed to the current organization (multi-org is WIP per release notes).
 */
export class AiReportPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.reports);
  }

  levelToggle(level: 'Building' | 'Floor'): Locator {
    return this.page.getByRole('button', { name: level, exact: true }).first();
  }

  section(re: RegExp): Locator {
    return this.page.getByText(re).filter({ visible: true }).first();
  }

  /** Open the top-right scope selector (rightmost header button). */
  async openSelector(): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            const btns = [...document.querySelectorAll('button')].filter(
              (b) =>
                (b as HTMLElement).offsetParent !== null &&
                b.getBoundingClientRect().x > 1000 &&
                !/^(Building|Floor|Live|Historical|Analytics|Today|This Week|This Month)$/.test(b.textContent?.trim() || '') &&
                (b.textContent?.trim().length || 0) > 3,
            );
            const sel = btns.sort((a, b) => b.getBoundingClientRect().x - a.getBoundingClientRect().x)[0];
            if (!sel) return false;
            sel.setAttribute('data-test-rsel', '1');
            return true;
          }),
        { timeout: 30_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-rsel="1"]').click();
    await expect(this.page.getByText('Buildings', { exact: true }).filter({ visible: true }).first()).toBeVisible({ timeout: 15_000 });
  }

  /** Pick a site/building option from the open selector. */
  async pickOption(name: string): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate((n) => {
            const item = [...document.querySelectorAll('*')].find(
              (e) => e.children.length === 0 && e.textContent?.trim() === n && (e as HTMLElement).offsetParent !== null,
            );
            if (!item) return false;
            let el: Element | null = item;
            for (let i = 0; i < 5 && el; i++) {
              el = el.parentElement;
              if (el && getComputedStyle(el).cursor === 'pointer') {
                el.setAttribute('data-test-opt', '1');
                return true;
              }
            }
            item.setAttribute('data-test-opt', '1');
            return true;
          }, name),
        { timeout: 15_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-opt="1"]').click();
  }

  /** Selector dropdown tabs, e.g. Sites / Buildings (never Organizations — BUG-1). */
  selectorTabs(): Locator {
    return this.page.getByText(/^(Sites|Buildings|Floors|Organizations)$/).filter({ visible: true });
  }
}
