import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Overview Map (`/overview-map`) — Pulse v1.1.2.
 *
 * A MapLibre GL (2D) / Three.js (3D) interactive building map with a
 * SITES → BUILDINGS → FLOORS → ROOMS hierarchy, a right-hand telemetry rail
 * (Weather / IEQ / Alarms / Compliance / AI Insights) and an equipment bar that
 * opens per-device panels (Live / Historical / Analytics, with fullscreen/close).
 *
 * Map markers and the bottom-right map controls sit under a pointer-events
 * overlay, so real clicks on them are unreliable — those flows are exercised via
 * the equipment bar and documented manually.
 */
export class OverviewMapPage extends BasePage {
  constructor(page: Page) {
    super(page, ROUTES.overviewMap);
  }

  hierarchyTab(name: 'Sites' | 'Buildings' | 'Floors' | 'Rooms'): Locator {
    return this.page.getByText(name, { exact: true }).filter({ visible: true }).first();
  }

  rightRail(section: RegExp): Locator {
    return this.page.getByText(section).filter({ visible: true }).first();
  }

  viewToggle(): Locator {
    return this.page.locator('button[title^="Switch to"]');
  }

  zoomIn(): Locator {
    return this.page.getByRole('button', { name: /zoom in/i });
  }

  /** Open a device panel from the equipment bar (cursor-pointer card). */
  async openEquipment(typeLabel: string): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate((label) => {
            const cards = [...document.querySelectorAll('div')].filter((d) => {
              if (getComputedStyle(d).cursor !== 'pointer') return false;
              const t = d.textContent || '';
              return t.includes(label) && /device/i.test(t) && t.length < 200;
            });
            if (!cards.length) return false;
            cards.sort((a, b) => a.textContent!.length - b.textContent!.length);
            cards[0].setAttribute('data-test-eqbar', '1');
            return true;
          }, typeLabel),
        { timeout: 30_000 },
      )
      .toBe(true);
    // A real DOM click bypasses the map's pointer overlay and triggers the
    // card's React handler (a Playwright force-click lands off-target here).
    await this.page.locator('[data-test-eqbar="1"]').evaluate((el) => (el as HTMLElement).click());
    // The panel is open once its Close control is present.
    await expect(this.page.getByRole('button', { name: 'Close' }).first()).toBeVisible({ timeout: 15_000 });
  }

  /** Open the Active Alarms panel from the telemetry rail. */
  async openAlarms(): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            const nodes = [...document.querySelectorAll('*')].filter(
              (e) => e.children.length === 0 && /^Active Alarms$/i.test(e.textContent?.trim() || ''),
            );
            for (const n of nodes) {
              let el: Element | null = n;
              for (let i = 0; i < 5 && el; i++) {
                el = el.parentElement;
                if (el && getComputedStyle(el).cursor === 'pointer') {
                  el.setAttribute('data-test-alarms', '1');
                  return true;
                }
              }
            }
            return false;
          }),
        { timeout: 30_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-alarms="1"]').evaluate((el) => (el as HTMLElement).click());
    await expect(this.alarmSearch()).toBeVisible({ timeout: 15_000 });
  }

  alarmSearch(): Locator {
    return this.page.getByPlaceholder('Search alarms...');
  }

  /** Open the detail dialog of the first alarm row. */
  async openFirstAlarm(): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            const rows = [...document.querySelectorAll('*')].filter((e) => {
              const t = e.textContent || '';
              return (
                /(WARNING|CRITICAL|MAJOR|MINOR)/.test(t) &&
                /Acknowledge/.test(t) &&
                t.length < 220 &&
                [...e.querySelectorAll('button')].some((b) => /Acknowledge/.test(b.textContent || ''))
              );
            });
            const leaf = rows.filter((e) => !rows.includes(e.parentElement as Element))[0];
            if (!leaf) return false;
            const title = [...leaf.querySelectorAll('*')].find(
              (e) =>
                getComputedStyle(e).cursor === 'pointer' &&
                !/Acknowledge|Clear|Unassigned/.test(e.textContent || '') &&
                (e.textContent || '').trim().length > 5,
            );
            (title || leaf).setAttribute('data-test-arow', '1');
            return true;
          }),
        { timeout: 20_000 },
      )
      .toBe(true);
    await this.page.locator('[data-test-arow="1"]').evaluate((el) => (el as HTMLElement).click());
  }
}

/** A device panel opened from the Overview Map equipment bar. */
export class MapDevicePanel {
  constructor(readonly page: Page) {}

  tab(name: 'Live' | 'Historical' | 'Analytics'): Locator {
    return this.page.getByRole('button', { name, exact: true }).first();
  }

  fullscreen(): Locator {
    return this.page.getByRole('button', { name: 'Fullscreen' }).first();
  }

  close(): Locator {
    return this.page.getByRole('button', { name: 'Close' }).first();
  }

  // The panel is an animated z-1100 modal; real clicks are intercepted during
  // the transition, so drive its controls with DOM-dispatched clicks.
  async switchTab(name: 'Live' | 'Historical' | 'Analytics'): Promise<void> {
    await this.tab(name).evaluate((el) => (el as HTMLElement).click());
  }

  async clickFullscreen(): Promise<void> {
    await this.fullscreen().evaluate((el) => (el as HTMLElement).click());
  }

  async clickClose(): Promise<void> {
    await this.close().evaluate((el) => (el as HTMLElement).click());
  }
}
