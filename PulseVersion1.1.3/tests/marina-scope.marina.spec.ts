import { test, expect, Page } from '@playwright/test';
import { MARINA_USER, MARINA_SCOPE, INVALID_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';
import {
  PortfolioDashboardPage,
  OverviewMapPage,
  ReportsPage,
} from '../pages/tenant/tenant-scope.page';

/**
 * Scoped Marina suite — user "QA Retest" (aahamed+11@alectechnologies.com), a
 * platform-tier Facility Manager scoped to the ALEC **Marina Plaza** site.
 *
 * Verifies hierarchy + device-type scope enforcement AND the functional flow.
 * Reference: {@link MARINA_SCOPE} — ALEC › MARINA PLAZA › 1 building › 4 floors
 * › 141 rooms; 552 in-scope devices across BMS + Security equipment.
 *
 * Runs under the `marina` project (storageState = marina.json).
 */

const bodyText = (page: Page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

async function readCountAfter(page: Page, label: RegExp): Promise<number | null> {
  const body = await bodyText(page);
  const m = body.match(new RegExp(`${label.source}\\D{0,4}(\\d[\\d,]*)`, 'i'));
  return m ? Number(m[1].replace(/,/g, '')) : null;
}

/* -------------------------- Authentication -------------------------- */
test.describe('Marina user — Authentication', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('MS-A1 · valid login lands on the Portfolio Dashboard', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(MARINA_USER.email, MARINA_USER.password);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByText(/Good (morning|afternoon|evening), QA Retest/i).first()).toBeVisible({
      timeout: 30_000,
    });
    expect(await login.getToken()).toBeTruthy();
  });

  test('MS-A2 · wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.attemptLogin(MARINA_USER.email, INVALID_USER.password);
    await expect(page).toHaveURL(/\/login\/?$/);
    expect(await login.getToken()).toBeFalsy();
  });
});

/* ----------------------- Organizational Hierarchy ------------------- */
test.describe('Marina user — Organizational Hierarchy', () => {
  test('MS-01 · Dashboard greets the scoped user', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    await expect(page.getByText(/Good (morning|afternoon|evening), QA Retest/i).first()).toBeVisible();
  });

  test('MS-02 · Dashboard shows the Marina Plaza scope counts', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    expect(await readCountAfter(page, /Sites/)).toBe(MARINA_SCOPE.counts.sites);
    expect(await readCountAfter(page, /Buildings/)).toBe(MARINA_SCOPE.counts.buildings);
    expect(await readCountAfter(page, /Floors/)).toBe(MARINA_SCOPE.counts.floors);
  });

  test('MS-03 · Overview Map exposes the full hierarchy incl. 141 rooms', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    const c = await map.scopeCounts();
    expect(c.sites).toBe(MARINA_SCOPE.counts.sites);
    expect(c.buildings).toBe(MARINA_SCOPE.counts.buildings);
    expect(c.floors).toBe(MARINA_SCOPE.counts.floors);
    expect(c.rooms).toBe(MARINA_SCOPE.counts.rooms);
  });

  test('MS-04 · localStorage resourceScope matches the Marina Plaza assignment', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const scope = await page.evaluate(() => {
      try {
        return JSON.parse(localStorage.getItem('pulse-resourceScope') || '{}');
      } catch {
        return {};
      }
    });
    expect(Array.isArray(scope.organizations) ? scope.organizations.length : 0).toBe(1);
    expect(Array.isArray(scope.sites) ? scope.sites.length : 0).toBe(MARINA_SCOPE.counts.sites);
    expect(Array.isArray(scope.buildings) ? scope.buildings.length : 0).toBe(
      MARINA_SCOPE.counts.buildings,
    );
    expect(Array.isArray(scope.floors) ? scope.floors.length : 0).toBe(MARINA_SCOPE.counts.floors);
  });
});

/* ----------------------- Device-Type filtering ---------------------- */
test.describe('Marina user — Device-Type filtering', () => {
  async function gotoAssets(page: Page): Promise<void> {
    await page.goto('/asset-management');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByText(/BMS/i).first()).toBeVisible({ timeout: 30_000 });
    // The inventory streams in ("Scanning asset fleet... 0 devices"); wait until
    // a non-zero device total has actually loaded before parsing.
    await expect
      .poll(
        async () => {
          const body = await bodyText(page);
          return !/Scanning asset fleet/i.test(body) && /[1-9][\d,]*\s*devices across/i.test(body);
        },
        { timeout: 45_000 },
      )
      .toBe(true);
  }

  test('MS-05 · Asset Management shows the scoped device total', async ({ page }) => {
    await gotoAssets(page);
    const body = await bodyText(page);
    const m = body.match(/(\d[\d,]*)\s*devices across 1 site/i);
    expect(m).not.toBeNull();
    expect(Number(m![1].replace(/,/g, ''))).toBe(MARINA_SCOPE.counts.devices);
  });

  test('MS-06 · In-scope BMS + Security device types are listed', async ({ page }) => {
    await gotoAssets(page);
    const body = await bodyText(page);
    for (const type of ['Lighting', 'HVAC', 'Occupancy Sensor', 'Water Meter', 'AC Meter', 'Access Control']) {
      expect(body, `device type "${type}" should be listed`).toMatch(
        new RegExp(`${type.replace(/[()]/g, '\\$&')}\\s*\\d+\\s*devices`, 'i'),
      );
    }
  });

  test('MS-07 · BMS + Security totals reconcile to the scoped device total', async ({ page }) => {
    await gotoAssets(page);
    const body = await bodyText(page);
    const totals = [...body.matchAll(/(\d+)\s*types?\s*[·•]\s*(\d[\d,]*)\s*devices/gi)].map((m) =>
      Number(m[2].replace(/,/g, '')),
    );
    expect(totals.length).toBeGreaterThanOrEqual(1);
    const sum = totals.reduce((a, b) => a + b, 0);
    expect(sum).toBe(MARINA_SCOPE.counts.devices);
  });
});

/* --------------------------- Functional flow ------------------------ */
test.describe('Marina user — Functional flow', () => {
  test('MS-08 · Building Performance lists the Marina Plaza building', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const body = await bodyText(page);
    expect(body).toMatch(/Building Performance/i);
    test.skip(/No building data available/i.test(body), 'building telemetry not loaded (BUG-9)');
    expect(body).toMatch(/Marina Plaza/i);
  });

  test('MS-09 · Report scope selector is limited to Marina Plaza', async ({ page }) => {
    const reports = new ReportsPage(page);
    await reports.goto();
    const text = await reports.scopeSelectorText();
    expect(text).toMatch(/ALEC/);
    expect(text).toMatch(/MARINA PLAZA/i);
  });

  test('MS-10 · Overview Map renders a 2D floor-plan', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  });
});

/* ----------------------- Negative access control -------------------- */
test.describe('Marina user — negative access control', () => {
  for (const route of ['/settings/roles', '/settings/users', '/systemintegrator']) {
    test(`MS-11 · Admin route ${route} is not available`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('domcontentloaded');
      const onAdmin = await page
        .getByRole('heading', { name: /Role Management|User Management|Organization Dashboard/i })
        .first()
        .isVisible()
        .catch(() => false);
      expect(onAdmin, `should not reach ${route}`).toBeFalsy();
    });
  }

  test('MS-12 · Primary navigation excludes admin sections', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') || ''),
    );
    expect(hrefs.some((h) => /\/settings\/|\/systemintegrator/.test(h))).toBeFalsy();
  });
});
