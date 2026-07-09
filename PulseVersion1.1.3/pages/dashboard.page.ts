import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Portfolio Dashboard (`/`). Shows the org-wide health score, hierarchy counts
 * (sites / buildings / floors / devices), sustainability KPIs, alarm summary,
 * a Building Performance carousel and the Immediate Actions panel.
 */
export class DashboardPage extends BasePage {
  readonly healthScore: Locator;
  readonly alarmsWidget: Locator;
  readonly carouselNext: Locator;
  readonly carouselPrev: Locator;
  readonly immediateActions: Locator;
  readonly talkToBuilding: Locator;

  constructor(page: Page) {
    super(page, ROUTES.dashboard);
    this.healthScore = page.getByText(/Health Score/i).first();
    this.alarmsWidget = page.getByText(/^Alarms$/i).first();
    this.carouselNext = page.getByRole('button', { name: /next slide/i });
    this.carouselPrev = page.getByRole('button', { name: /previous slide/i });
    this.immediateActions = page.getByText(/Immediate Actions Required/i).first();
    this.talkToBuilding = page.getByText(/Talk to My Building/i).first();
  }

  /** Returns the four hierarchy counters as { Sites, Buildings, Floors, Devices }. */
  async hierarchyCounts(): Promise<Record<string, string>> {
    // Counts load asynchronously — wait until the Sites value is a number.
    await this.page.waitForFunction(() => {
      const spans = [...document.querySelectorAll('span')].filter(
        (s) => s.children.length === 0 && s.textContent?.trim() === 'Sites',
      );
      return spans.some((n) => {
        const v = n.parentElement?.querySelector('span:last-child')?.textContent?.trim();
        return !!v && /^\d[\d,]*$/.test(v);
      });
    }, { timeout: 20_000 });

    return this.page.evaluate(() => {
      const out: Record<string, string> = {};
      for (const label of ['Sites', 'Buildings', 'Floors', 'Devices']) {
        const spans = [...document.querySelectorAll('span')].filter(
          (s) => s.children.length === 0 && s.textContent?.trim() === label,
        );
        for (const n of spans) {
          const v = n.parentElement?.querySelector('span:last-child')?.textContent?.trim();
          if (v && /^\d[\d,]*$/.test(v)) { out[label] = v; break; }
        }
      }
      return out;
    });
  }
}
