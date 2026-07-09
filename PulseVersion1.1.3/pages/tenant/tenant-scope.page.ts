import { expect, Locator, Page } from '@playwright/test';

/**
 * Page objects for the scoped Tenant experience (Organization Admin restricted
 * to a single site). These pages render only the resources inside the user's
 * assigned resource scope, so the helpers here expose the scope-defining figures
 * (sites / buildings / floors / rooms / devices and device-type breakdown) that
 * the spec asserts against {@link TENANT_SCOPE}.
 */

/** Read the first integer that appears immediately after a label in body text. */
async function readCountAfter(page: Page, label: RegExp): Promise<number | null> {
  const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const re = new RegExp(`${label.source}\\D{0,4}(\\d[\\d,]*)`, 'i');
  const m = body.match(re);
  return m ? Number(m[1].replace(/,/g, '')) : null;
}

/** Portfolio Dashboard — the tenant landing page ("Good morning, <name>"). */
export class PortfolioDashboardPage {
  readonly greeting: Locator;

  constructor(readonly page: Page) {
    this.greeting = page.getByText(/Good (morning|afternoon|evening),/i).first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.greeting).toBeVisible({ timeout: 30_000 });
  }

  /** Wait until the sidebar navigation links have rendered. */
  async waitForNav(): Promise<void> {
    await expect
      .poll(
        async () =>
          this.page.evaluate(() => {
            const hrefs = Array.from(document.querySelectorAll('a[href]')).map(
              (a) => a.getAttribute('href') || '',
            );
            // The reports link is the last of the four tenant links to render.
            return (
              hrefs.some((h) => /\/asset-management/.test(h)) &&
              hrefs.some((h) => /\/overview-map/.test(h)) &&
              hrefs.some((h) => /\/reports/.test(h))
            );
          }),
        { timeout: 30_000 },
      )
      .toBe(true);
  }

  async scopeCounts() {
    return {
      sites: await readCountAfter(this.page, /Sites/),
      buildings: await readCountAfter(this.page, /Buildings/),
      floors: await readCountAfter(this.page, /Floors/),
      devices: await readCountAfter(this.page, /Devices/),
    };
  }
}

/** Asset Management — BMS equipment inventory scoped to the user's hierarchy. */
export class AssetManagementPage {
  constructor(readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/asset-management');
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByText(/BMS/i).first()).toBeVisible({ timeout: 30_000 });
    // The equipment inventory loads asynchronously; wait for the
    // "N types · M devices" summary to render before parsing.
    await expect
      .poll(async () => (await this.equipmentSummary()) !== null, { timeout: 30_000 })
      .toBe(true);
  }

  /** The "N types · M devices" summary in the BMS Equipment header. */
  async equipmentSummary() {
    const body = await this.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    // Separator may be a middle dot (·) or bullet; be tolerant.
    const m = body.match(/(\d+)\s*types?\s*[·•]\s*(\d[\d,]*)\s*devices/i);
    return m ? { types: Number(m[1]), devices: Number(m[2].replace(/,/g, '')) } : null;
  }

  /** Device-type -> in-scope device count, parsed from the "<Type> N devices" cards. */
  async deviceTypeCounts(): Promise<Record<string, number>> {
    const body = await this.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const out: Record<string, number> = {};
    const re =
      /(Lighting|HVAC|Occupancy Sensor|CO(?:₂|2)\s*Sensor|Air Quality|CCTV|Presence)\s*(\d[\d,]*)\s*devices/gi;
    // Canonical Title-Case names so callers can look up by a stable key
    // regardless of whether the UI card rendered the label upper-cased.
    const canonical: Record<string, string> = {
      lighting: 'Lighting',
      hvac: 'HVAC',
      'occupancy sensor': 'Occupancy Sensor',
      'co₂ sensor': 'CO₂ Sensor',
      'co2 sensor': 'CO₂ Sensor',
      'air quality': 'Air Quality',
      cctv: 'CCTV',
      presence: 'Presence',
    };
    for (const m of body.matchAll(re)) {
      const key = canonical[m[1].toLowerCase().replace(/\s+/g, ' ')] ?? m[1];
      if (out[key] === undefined) out[key] = Number(m[2].replace(/,/g, ''));
    }
    return out;
  }

  async bodyText(): Promise<string> {
    return this.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  }
}

/** Overview Map — 2D floor-plan; exposes the full hierarchy incl. room count. */
export class OverviewMapPage {
  constructor(readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/overview-map');
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByText(/ROOMS/i).first()).toBeVisible({ timeout: 30_000 });
  }

  async scopeCounts() {
    return {
      sites: await readCountAfter(this.page, /Sites/),
      buildings: await readCountAfter(this.page, /Buildings/),
      floors: await readCountAfter(this.page, /Floors/),
      rooms: await readCountAfter(this.page, /Rooms/),
    };
  }
}

/** AI Reports — building-level AI performance report with a scope selector. */
export class ReportsPage {
  constructor(readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/reports');
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.page.getByText(/AI Performance Report/i).first()).toBeVisible({ timeout: 30_000 });
    // The report body is generated asynchronously ("Loading..."); wait until it
    // has resolved (a SCORE and the chapter list appear) before asserting.
    await expect
      .poll(
        async () => {
          const body = await this.scopeSelectorText();
          return /SCORE/i.test(body) && /Briefing/i.test(body);
        },
        { timeout: 45_000 },
      )
      .toBe(true);
  }

  /** The distinct scope options offered in the report scope selector. */
  async scopeSelectorText(): Promise<string> {
    return this.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  }
}
