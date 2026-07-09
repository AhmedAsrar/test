import { test, expect } from '@playwright/test';
import { TENANT_SCOPE } from '../data/credentials';
import {
  PortfolioDashboardPage,
  AssetManagementPage,
  OverviewMapPage,
  ReportsPage,
} from '../pages/tenant/tenant-scope.page';

/**
 * Scoped Tenant suite — verifies that the Organizational Hierarchy and
 * Device-Type filtering assigned to the user "Test QA"
 * (aahamed+12@alectechnologies.com) at creation time are correctly enforced
 * across the tenant application.
 *
 * Reference scope (see {@link TENANT_SCOPE}): ALEC › ALEC DIC YARD ›
 * {ALEMCO Head Office, Whitespace (DIC)} › 4 floors › 128 rooms; device types
 * Lighting / HVAC / Occupancy Sensor / CO₂ Sensor (494 in-scope devices).
 *
 * Runs under the `tenant` project (storageState = tenant.json).
 */

test.describe('Scoped Tenant — Organizational Hierarchy', () => {
  test('TS-01 · Portfolio Dashboard greets the scoped user', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    await expect(page.getByText(/Good (morning|afternoon|evening), Test QA/i).first()).toBeVisible();
  });

  test('TS-02 · Dashboard shows the scoped site/building/floor counts', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const c = await dash.scopeCounts();
    expect(c.sites).toBe(TENANT_SCOPE.counts.sites);
    expect(c.buildings).toBe(TENANT_SCOPE.counts.buildings);
    expect(c.floors).toBe(TENANT_SCOPE.counts.floors);
  });

  test('TS-03 · Overview Map exposes the full hierarchy incl. 128 rooms', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    const c = await map.scopeCounts();
    expect(c.sites).toBe(TENANT_SCOPE.counts.sites);
    expect(c.buildings).toBe(TENANT_SCOPE.counts.buildings);
    expect(c.floors).toBe(TENANT_SCOPE.counts.floors);
    expect(c.rooms).toBe(TENANT_SCOPE.counts.rooms);
  });

  test('TS-04 · localStorage resourceScope matches the assigned organisation', async ({ page }) => {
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
    expect(Array.isArray(scope.sites) ? scope.sites.length : 0).toBe(TENANT_SCOPE.counts.sites);
    expect(Array.isArray(scope.buildings) ? scope.buildings.length : 0).toBe(
      TENANT_SCOPE.counts.buildings,
    );
    expect(Array.isArray(scope.floors) ? scope.floors.length : 0).toBe(TENANT_SCOPE.counts.floors);
  });
});

test.describe('Scoped Tenant — Device-Type filtering', () => {
  test('TS-05 · Asset Management shows the in-scope device-type breakdown', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();

    const counts = await assets.deviceTypeCounts();
    // Every expected in-scope device type must be present.
    for (const type of Object.keys(TENANT_SCOPE.deviceTypes)) {
      expect(counts[type], `device type "${type}" should be listed`).toBeGreaterThan(0);
    }
  });

  test('TS-06 · Device-type counts sum to the equipment total (data consistency)', async ({
    page,
  }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();

    const summary = await assets.equipmentSummary();
    const counts = await assets.deviceTypeCounts();
    expect(summary, 'BMS equipment summary should render').not.toBeNull();

    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(summary!.types).toBe(Object.keys(TENANT_SCOPE.deviceTypes).length);
    expect(sum).toBe(summary!.devices);
  });

  test('TS-07 · Device total is limited to the scoped hierarchy', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const summary = await assets.equipmentSummary();
    // Scoped devices must be far below the organisation-wide total (1115).
    expect(summary!.devices).toBeGreaterThan(0);
    expect(summary!.devices).toBeLessThan(1115);
  });

  test('TS-08 · CCTV (assigned but not deployed at this site) is not surfaced', async ({ page }) => {
    // Expected behaviour: CCTV was granted in the user's scope, but ALEC DIC Yard
    // has no CCTV devices deployed yet (planned for a future rollout), so there
    // are no devices of that type to display. Not a defect. If CCTV devices are
    // later commissioned at this site, this expectation should be revisited.
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const body = await assets.bodyText();
    expect(body).not.toMatch(/\bCCTV\b/i);
  });
});

test.describe('Scoped Tenant — Reports scope', () => {
  test('TS-09 · Report scope selector is limited to the assigned hierarchy', async ({ page }) => {
    const reports = new ReportsPage(page);
    await reports.goto();
    const text = await reports.scopeSelectorText();
    expect(text).toMatch(/ALEC/);
    expect(text).toMatch(/ALEC DIC YARD/i);
    // The renamed in-scope building appears in the selector.
    expect(text).toMatch(/ALEMCO Head Office/i);
  });
});

test.describe('Scoped Tenant — negative access control', () => {
  for (const route of ['/settings/roles', '/settings/users', '/systemintegrator']) {
    test(`TS-10 · Admin route ${route} is not available to the tenant user`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('domcontentloaded');
      // The tenant must not see Super-Admin management surfaces. Either the app
      // redirects away, or it does not render the admin management heading.
      const onAdminSurface = await page
        .getByRole('heading', { name: /Role Management|User Management|Organization Dashboard/i })
        .first()
        .isVisible()
        .catch(() => false);
      expect(onAdminSurface, `tenant should not reach ${route}`).toBeFalsy();
    });
  }

  test('TS-11 · Primary tenant navigation excludes admin sections', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') || ''),
    );
    expect(hrefs.some((h) => /\/settings\//.test(h))).toBeFalsy();
    expect(hrefs.some((h) => /\/systemintegrator/.test(h))).toBeFalsy();
  });
});
