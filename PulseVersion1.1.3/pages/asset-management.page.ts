import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Asset Management (`/asset-management`) — organization / site / building scoped
 * equipment explorer for Pulse v1.1.2.
 *
 * Hierarchy of pages, all under the same route with query params:
 *   /asset-management                 → scope overview (equipment cards)
 *   /asset-management?type=HVAC       → device list for an equipment type
 *   /asset-management?type=HVAC&device=<id> → single device detail
 */
export class AssetManagementPage extends BasePage {
  readonly searchDevices: Locator;

  constructor(page: Page) {
    super(page, ROUTES.assetManagement);
    this.searchDevices = page.getByPlaceholder('Search devices...');
  }

  /** The visible scope pill (Organization / Site / Building — case-insensitive). */
  scopeBadge(scope: 'Organization' | 'Site' | 'Building'): Locator {
    return this.page.getByText(new RegExp(`^${scope}$`, 'i')).filter({ visible: true }).first();
  }

  /** A visible section label (avoids hidden AI-panel duplicates). */
  section(re: RegExp): Locator {
    return this.page.getByText(re).filter({ visible: true }).first();
  }

  /** Top-right site/building selector (2nd "ALEC" button; 1st is the breadcrumb). */
  selectorButton(): Locator {
    return this.page.getByRole('button', { name: /ALEC/ }).last();
  }

  async openSelector(): Promise<void> {
    await this.selectorButton().click();
    await expect(this.page.getByPlaceholder(/search sites|search buildings/i)).toBeVisible();
  }

  /** Click a cursor-pointer equipment card by its type label and open its list. */
  async openEquipment(typeLabel: string): Promise<void> {
    // Equipment cards hydrate asynchronously — poll until the card is taggable.
    await expect
      .poll(
        async () =>
          this.page.evaluate((label) => {
            const cards = [...document.querySelectorAll('div')].filter((d) => {
              if (getComputedStyle(d).cursor !== 'pointer') return false;
              const t = d.textContent || '';
              return t.includes(label) && /devices/i.test(t) && /%/.test(t) && t.length < 500;
            });
            if (!cards.length) return false;
            cards.sort((a, b) => a.textContent!.length - b.textContent!.length);
            cards[0].setAttribute('data-test-eq', '1');
            return true;
          }, typeLabel),
        { timeout: 25_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-eq="1"]').click();
  }

  /** Select an item from the open selector dropdown (site or building). */
  async pickFromSelector(name: string): Promise<void> {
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
              if (el && (getComputedStyle(el).cursor === 'pointer' || el.tagName === 'BUTTON')) {
                el.setAttribute('data-test-pick', '1');
                return true;
              }
            }
            item.setAttribute('data-test-pick', '1');
            return true;
          }, name),
        { timeout: 15_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-pick="1"]').click();
  }
}

/** Device list view (`?type=<TYPE>`). */
export class DeviceListPage {
  readonly search: Locator;
  readonly tableToggle: Locator;
  readonly gridToggle: Locator;

  constructor(readonly page: Page) {
    this.search = page.getByPlaceholder('Search devices...');
    this.tableToggle = page.getByRole('button', { name: /Table/ }).first();
    this.gridToggle = page.getByRole('button', { name: /Grid/ }).first();
  }

  table(): Locator {
    return this.page.locator('table').filter({ visible: true }).first();
  }

  columnHeader(name: string): Locator {
    return this.page.getByRole('columnheader', { name, exact: true });
  }

  rows(): Locator {
    return this.page.locator('tbody tr').filter({ visible: true });
  }

  async openTable(): Promise<void> {
    await this.tableToggle.click();
    await expect(this.table()).toBeVisible();
  }

  /** Result counter text, e.g. "5 of 264 devices". */
  resultCount(): Locator {
    return this.page.getByText(/\d+ of \d+ devices/).filter({ visible: true }).first();
  }

  back(): Locator {
    return this.page.getByRole('button').filter({ has: this.page.getByText('arrow_back', { exact: true }) }).first();
  }
}

/** Single device detail (`?type=<TYPE>&device=<id>`). */
export class DeviceDetailPage {
  constructor(readonly page: Page) {}

  tab(name: 'Live' | 'Historical' | 'Analytics'): Locator {
    return this.page.getByRole('button', { name, exact: true }).last();
  }

  async switchTo(name: 'Live' | 'Historical' | 'Analytics'): Promise<void> {
    await this.tab(name).click();
  }

  back(): Locator {
    return this.page.getByRole('button').filter({ has: this.page.getByText('arrow_back', { exact: true }) }).first();
  }
}
