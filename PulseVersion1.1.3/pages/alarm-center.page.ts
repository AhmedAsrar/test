import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Alarm Center (`/alarms`) — Pulse v1.1.2.
 *
 * Reached from the sidebar Operations group ("Alarms"). Organization-scoped by
 * default, it offers Live / Historical / Analytics views, severity tiles that
 * double as filters, status tabs (Historical), device-category chips, a search
 * box, a paginated alarm list and an Alarm Details dialog. The top-right "ALEC"
 * selector re-scopes the whole page to a Site or a Building.
 *
 * The header tab-bar and list re-render on interaction, so the helpers use
 * DOM-dispatched clicks + polling rather than animated real clicks.
 */
export class AlarmCenterPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.alarms);
  }

  header(): Locator {
    return this.page.getByRole('heading', { name: /Alarm Center/i }).first();
  }

  scopeBadge(): Locator {
    return this.page.getByText(/^(ORGANIZATION|SITE|BUILDING)$/i).filter({ visible: true }).first();
  }

  searchBox(): Locator {
    return this.page.getByPlaceholder('Search alarms...');
  }

  modeTab(mode: 'Live' | 'Historical' | 'Analytics'): Locator {
    return this.page.getByRole('button', { name: mode, exact: true }).first();
  }

  /** Switch Live / Historical / Analytics via a DOM-dispatched click (animated bar). */
  async switchMode(mode: 'Live' | 'Historical' | 'Analytics'): Promise<void> {
    await this.page.evaluate((name) => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => (b as HTMLElement).offsetParent !== null && b.textContent?.trim() === name,
      );
      (btn as HTMLElement | undefined)?.click();
    }, mode);
    await this.page.waitForTimeout(1500);
  }

  /** The alarm total currently reported by the list header. */
  async foundCount(): Promise<number> {
    return this.page.evaluate(() => {
      // The list header count is immediately followed by "Showing N", which
      // disambiguates it from the "N active alarms" monitoring sub-title.
      // Historical/Analytics render "N Alarms Found"; Live renders "N Active Alarms".
      const m = document.body.innerText.match(/([\d,]+)\s*(?:Alarms\s*Found|Active\s*Alarms)\s*Showing/i);
      return m ? Number(m[1].replace(/,/g, '')) : -1;
    });
  }

  /** Poll until the list header reports a populated (non-zero) count. */
  async waitForList(): Promise<void> {
    await expect.poll(async () => this.foundCount(), { timeout: 30_000 }).toBeGreaterThan(0);
  }

  /** Poll until the list header count settles to an exact value. */
  async waitForCount(expected: number): Promise<void> {
    await expect.poll(async () => this.foundCount(), { timeout: 20_000 }).toBe(expected);
  }

  /** Click a status tab (Historical view): All / Active / Cleared / Acknowledged. */
  async selectStatus(status: 'All' | 'Active' | 'Cleared' | 'Acknowledged'): Promise<void> {
    await this.page.evaluate((s) => {
      const btn = [...document.querySelectorAll('button')].find((b) =>
        new RegExp(`^${s}\\s*[\\d,]+$`).test((b.textContent || '').replace(/\s+/g, ' ').trim()),
      );
      (btn as HTMLElement | undefined)?.click();
    }, status);
    await this.page.waitForTimeout(1500);
  }

  /** Click a device-category chip (e.g. "HVAC", "AC Meter"). */
  async selectCategory(name: string): Promise<void> {
    await this.page.evaluate((n) => {
      const btn = [...document.querySelectorAll('button')].find((b) =>
        new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[\\d,]+$`).test(
          (b.textContent || '').replace(/\s+/g, ' ').trim(),
        ),
      );
      (btn as HTMLElement | undefined)?.click();
    }, name);
    await this.page.waitForTimeout(1500);
  }

  /** Type into the search box (React-controlled input). */
  async search(term: string): Promise<void> {
    await this.page.evaluate((v) => {
      const input = document.querySelector('input[placeholder="Search alarms..."]') as HTMLInputElement | null;
      if (!input) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, term);
    await this.page.waitForTimeout(1600);
  }

  emptyState(): Locator {
    return this.page.getByText(/No alarms found for the selected filters/i);
  }

  /** Open the Alarm Details dialog by clicking the first alarm row (retried). */
  async openFirstAlarm(): Promise<void> {
    await this.waitForList();
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            if (document.querySelector('[role="dialog"]')) return true;
            const row = [...document.querySelectorAll('div')].find((d) => {
              const h = d.querySelector('h4');
              return !!h && /Failure|Mismatch|Alert|Alarm|Deviation|OFF|Polarity/i.test(h.textContent || '') &&
                getComputedStyle(d).cursor === 'pointer';
            });
            (row as HTMLElement | undefined)?.click();
            return !!document.querySelector('[role="dialog"]');
          }),
        { timeout: 15_000, intervals: [400, 700, 1000, 1200] },
      )
      .toBe(true);
    await expect(this.dialog()).toBeVisible({ timeout: 10_000 });
  }

  dialog(): Locator {
    return this.page.getByRole('dialog');
  }

  async closeDialog(): Promise<void> {
    await this.page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      const close = dlg && [...dlg.querySelectorAll('button')].find((b) => /close/i.test(b.textContent || ''));
      (close as HTMLElement | undefined)?.click();
    });
  }

  /** Open the top-right "ALEC" scope selector dropdown. */
  async openScopeSelector(): Promise<void> {
    await this.page.evaluate(() => {
      const btns = [...document.querySelectorAll('button')].filter((b) =>
        /^(ALEC|ALEC DIC YARD|.+)$/.test((b.textContent || '').trim()) && (b as HTMLElement).offsetParent !== null,
      );
      // rightmost header button that opens the site/building picker
      const target = [...document.querySelectorAll('button')]
        .filter((b) => (b as HTMLElement).offsetParent !== null)
        .sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left)
        .find((b) => /ALEC|DIC YARD|Whitespace/i.test(b.textContent || '') && b.getBoundingClientRect().top < 120);
      (target as HTMLElement | undefined)?.click();
      void btns;
    });
    await this.page.waitForTimeout(1000);
  }

  /** Select a site from the scope selector (SITES tab). */
  async selectSite(name: string): Promise<void> {
    await this.openScopeSelector();
    await this.page.evaluate((n) => {
      const opt = [...document.querySelectorAll('*')].find(
        (e) => e.children.length <= 2 && (e.textContent || '').replace(/\s+/g, ' ').trim() === n && getComputedStyle(e).cursor === 'pointer',
      ) || [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.textContent || '').trim() === n);
      (opt as HTMLElement | undefined)?.click();
    }, name);
    await this.page.waitForTimeout(2500);
  }
}
