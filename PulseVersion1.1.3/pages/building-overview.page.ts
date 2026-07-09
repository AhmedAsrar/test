import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Building Overview / Visualization (`/building-overview`) — Pulse v1.1.2.
 *
 * Organization portfolio explorer with a buildings grid/table (search, sort,
 * status filter) that drills into the Site → Building → Floor → Room → Device
 * hierarchy (all under the hash route `/site/#/<...>`), each level offering
 * Live / Historical / Analytics views.
 */
export class BuildingOverviewPage extends BasePage {
  readonly searchBuildings: Locator;
  readonly tableToggle: Locator;
  readonly gridToggle: Locator;

  constructor(page: Page) {
    super(page, ROUTES.buildingOverview);
    this.searchBuildings = page.getByPlaceholder('Search buildings...');
    this.tableToggle = page.getByRole('button', { name: /Table/ }).first();
    this.gridToggle = page.getByRole('button', { name: /Grid/ }).first();
  }

  scopeBadge(scope: 'Organization' | 'Site' | 'Building' | 'Floor' | 'Room'): Locator {
    return this.page.getByText(new RegExp(`^${scope}$`, 'i')).filter({ visible: true }).first();
  }

  /** The native sort <select> (Name / Alarms). */
  sortSelect(): Locator {
    return this.page.locator('select').first();
  }

  /** The native status-filter <select> (All / Critical / Needs Attention / Good). */
  statusSelect(): Locator {
    return this.page.locator('select').last();
  }

  /** "N of M buildings" counter text. */
  countText(): Locator {
    return this.page.getByText(/\d+ of \d+ buildings/).filter({ visible: true }).first();
  }

  /** Rightmost "ALEC" button — the site/building scope selector. */
  async openSelector(): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            const btns = [...document.querySelectorAll('button')].filter(
              (b) => (b as HTMLElement).offsetParent !== null && /ALEC/.test(b.textContent || ''),
            );
            if (!btns.length) return false;
            const sel = btns.sort((a, b) => b.getBoundingClientRect().x - a.getBoundingClientRect().x)[0];
            sel.setAttribute('data-test-sel', '1');
            return true;
          }),
        { timeout: 30_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-sel="1"]').evaluate((el) => (el as HTMLElement).click());
    await expect(this.page.getByPlaceholder(/search sites|search buildings/i).first()).toBeVisible({ timeout: 15_000 });
  }

  /** Click a cursor-pointer card/option by its exact label text. */
  async clickCard(label: string): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate((name) => {
            const node = [...document.querySelectorAll('*')].find(
              (e) => e.children.length === 0 && e.textContent?.trim() === name && (e as HTMLElement).offsetParent !== null,
            );
            if (!node) return false;
            let el: Element | null = node;
            for (let i = 0; i < 6 && el; i++) {
              el = el.parentElement;
              if (el && getComputedStyle(el).cursor === 'pointer') {
                el.setAttribute('data-test-card', '1');
                return true;
              }
            }
            return false;
          }, label),
        { timeout: 25_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-card="1"]').evaluate((el) => (el as HTMLElement).click());
    await this.page.locator('[data-test-card="1"]').evaluate((el) => el.removeAttribute('data-test-card')).catch(() => {});
  }

  /** Switch the Live / Historical / Analytics view mode. */
  async switchMode(mode: 'Live' | 'Historical' | 'Analytics'): Promise<void> {
    await this.page.evaluate((name) => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => (b as HTMLElement).offsetParent !== null && new RegExp(`^${name}$`).test(b.textContent?.trim() || ''),
      );
      (btn as HTMLElement | undefined)?.click();
    }, mode);
  }

  /**
   * From a Room page, open a device card (HVAC / Lighting / Occupancy). The card
   * carries an `arrow_forward` affordance (shown/persisted on hover) and clicking
   * it navigates to the device detail.
   */
  async openRoomDevice(match: RegExp): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate((src) => {
            const re = new RegExp(src, 'i');
            const arrows = [...document.querySelectorAll('*')].filter(
              (e) => e.children.length === 0 && /arrow_forward/.test(e.textContent || '') && (e as HTMLElement).offsetParent !== null,
            );
            for (const a of arrows) {
              let c: Element | null = a;
              for (let i = 0; i < 7 && c; i++) {
                c = c.parentElement;
                if (c && re.test(c.textContent || '') && (c.textContent || '').length < 240) {
                  c.setAttribute('data-test-dev', '1');
                  return true;
                }
              }
            }
            return false;
          }, match.source),
        { timeout: 25_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-dev="1"]').evaluate((el) => (el as HTMLElement).click());
  }
}
