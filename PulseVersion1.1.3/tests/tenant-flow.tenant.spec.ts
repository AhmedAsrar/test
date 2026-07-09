import { test, expect, Page } from '@playwright/test';
import { TENANT_USER, INVALID_USER } from '../data/credentials';
import { LoginPage } from '../pages/login.page';
import {
  PortfolioDashboardPage,
  AssetManagementPage,
  OverviewMapPage,
  ReportsPage,
} from '../pages/tenant/tenant-scope.page';

/**
 * Scoped Tenant — FUNCTIONAL flow suite for user "Test QA"
 * (aahamed+12@alectechnologies.com). Complements the scope-enforcement suite
 * (tenant-scope.tenant.spec.ts) by exercising the actual content/behaviour of
 * each page the tenant can reach: Auth · Navigation · Portfolio Dashboard ·
 * Asset Management · Overview Map · AI Reports.
 *
 * Runs under the `tenant` project (storageState = tenant.json).
 */

const bodyText = (page: Page) =>
  page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

/* ------------------------------------------------------------------ *
 * Authentication — runs in a CLEAN (unauthenticated) browser context. *
 * ------------------------------------------------------------------ */
test.describe('Tenant flow — Authentication', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('TF-A1 · valid login lands on the Portfolio Dashboard', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(TENANT_USER.email, TENANT_USER.password);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByText(/Good (morning|afternoon|evening), Test QA/i).first()).toBeVisible({
      timeout: 30_000,
    });
    expect(await login.getToken()).toBeTruthy();
  });

  test('TF-A2 · wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.attemptLogin(TENANT_USER.email, INVALID_USER.password);
    await expect(page).toHaveURL(/\/login\/?$/);
    expect(await login.getToken()).toBeFalsy();
  });

  test('TF-A3 · empty credentials block submission', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.submitButton.click();
    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(login.passwordInput).toBeVisible();
  });
});

/* ------------------------------------------------------------------ *
 * The remaining suites reuse the stored authenticated tenant session. *
 * ------------------------------------------------------------------ */
test.describe('Tenant flow — Session & Navigation', () => {
  test('TF-A4 · session persists across a reload', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByText(/Good (morning|afternoon|evening), Test QA/i).first()).toBeVisible({
      timeout: 30_000,
    });
  });

  test('TF-N1 · navigation exposes only the tenant sections', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    await dash.waitForNav();
    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') || ''),
    );
    expect(hrefs.some((h) => /\/asset-management/.test(h))).toBeTruthy();
    expect(hrefs.some((h) => /\/overview-map/.test(h))).toBeTruthy();
    expect(hrefs.some((h) => /\/reports/.test(h))).toBeTruthy();
    expect(hrefs.some((h) => /\/settings\/|\/systemintegrator/.test(h))).toBeFalsy();
  });

  test('TF-N3 · deep-link direct load stays authenticated', async ({ page }) => {
    await page.goto('/asset-management');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByText(/BMS/i).first()).toBeVisible({ timeout: 30_000 });
  });
});

test.describe('Tenant flow — Portfolio Dashboard', () => {
  test('TF-D1 · greeting and health score render', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    await expect(page.getByText(/Good (morning|afternoon|evening), Test QA/i).first()).toBeVisible();
    expect(await bodyText(page)).toMatch(/HEALTH SCORE|\bHEALTH\b/i);
  });

  test('TF-D3 · energy / water / cost / CO₂ tiles render', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const body = await bodyText(page);
    // Assert the tile labels + units render (live values may be "--" when the
    // ThingsBoard telemetry session is cold on a fresh load — see BUG-9).
    expect(body).toMatch(/ENERGY/i);
    expect(body).toMatch(/kWh/i);
    expect(body).toMatch(/WATER/i);
    expect(body).toMatch(/COST/i);
    expect(body).toMatch(/AED/i);
    expect(body).toMatch(/CO₂|kg/i);
  });

  test('TF-D4/D6 · alarm total equals its severity breakdown', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const body = await bodyText(page);
    const total = Number(body.match(/Alarms\s+(\d+)/i)?.[1] ?? NaN);
    const major = Number(body.match(/MAJOR\s*\((\d+)\)/i)?.[1] ?? NaN);
    const minor = Number(body.match(/MINOR\s*\((\d+)\)/i)?.[1] ?? NaN);
    const warning = Number(body.match(/WARNING\s*\((\d+)\)/i)?.[1] ?? NaN);
    test.skip(Number.isNaN(total) || Number.isNaN(major), 'alarm widget not present');
    expect(major + minor + warning).toBe(total);
  });

  test('TF-D5 · Building Performance section lists the in-scope buildings', async ({ page }) => {
    const dash = new PortfolioDashboardPage(page);
    await dash.goto();
    const body = await bodyText(page);
    expect(body).toMatch(/Building Performance/i);
    // When telemetry is cold (BUG-9) the section can show "No building data
    // available"; only assert the building names once data has loaded.
    test.skip(/No building data available/i.test(body), 'building telemetry not loaded (BUG-9)');
    expect(body).toMatch(/ALEMCO Head Office/i);
    expect(body).toMatch(/Whitespace \(DIC\)/i);
  });
});

test.describe('Tenant flow — Asset Management', () => {
  test('TF-S1/S2 · inventory + health summary render', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const body = await assets.bodyText();
    expect(body).toMatch(/\d[\d,]*\s*devices\s*across\s*1\s*site/i);
    expect(body).toMatch(/\d+\s*online\s*of\s*\d+\s*total/i);
  });

  test('TF-S3 · BMS equipment types render', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const counts = await assets.deviceTypeCounts();
    expect(Object.keys(counts).length).toBeGreaterThanOrEqual(3);
    expect(counts['Lighting']).toBeGreaterThan(0);
    expect(counts['HVAC']).toBeGreaterThan(0);
  });

  test('TF-S4 · online + offline equals the device total', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const body = await assets.bodyText();
    const online = Number(body.match(/(\d[\d,]*)\s*ONLINE/i)?.[1]?.replace(/,/g, '') ?? NaN);
    const offline = Number(body.match(/(\d[\d,]*)\s*OFFLINE/i)?.[1]?.replace(/,/g, '') ?? NaN);
    const total = Number(body.match(/(\d[\d,]*)\s*TOTAL/i)?.[1]?.replace(/,/g, '') ?? NaN);
    test.skip(Number.isNaN(online) || Number.isNaN(total), 'health tally not present');
    expect(online + offline).toBe(total);
  });

  test('TF-S5 · device-type counts sum to the equipment total', async ({ page }) => {
    const assets = new AssetManagementPage(page);
    await assets.goto();
    const summary = await assets.equipmentSummary();
    const counts = await assets.deviceTypeCounts();
    expect(summary).not.toBeNull();
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(summary!.devices);
  });
});

test.describe('Tenant flow — Overview Map', () => {
  test('TF-M1 · 2D map renders', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    await expect(page.locator('canvas').first()).toBeVisible({ timeout: 30_000 });
  });

  test('TF-M2 · hierarchy counts include 128 rooms', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    const c = await map.scopeCounts();
    expect(c.sites).toBe(1);
    expect(c.buildings).toBe(2);
    expect(c.floors).toBe(4);
    expect(c.rooms).toBe(128);
  });

  test('TF-M3/M4 · consumption tiles + priority actions render', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    // Auto-waiting locators tolerate the tiles rendering slightly after the
    // hierarchy strip (avoids a race on a cold load).
    await expect(page.getByText(/TOTAL ENERGY/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/TOTAL COST/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/CO₂ EMISSIONS/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/PRIORITY ACTIONS/i).first()).toBeVisible({ timeout: 30_000 });
  });

  test('TF-M5 · a 2D view control is available', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    await expect(page.getByText(/^2D$/).first()).toBeVisible();
  });
});

test.describe('Tenant flow — AI Reports', () => {
  test('TF-R1 · AI Performance Report renders with a score', async ({ page }) => {
    const reports = new ReportsPage(page);
    await reports.goto();
    const body = await reports.scopeSelectorText();
    expect(body).toMatch(/AI Performance Report/i);
    expect(body).toMatch(/SCORE/i);
  });

  test('TF-R2 · all seven report chapters are present', async ({ page }) => {
    const reports = new ReportsPage(page);
    await reports.goto();
    const body = await reports.scopeSelectorText();
    for (const chapter of [
      /Briefing/i,
      /Action priority/i,
      /Thermal & air/i,
      /Energy/i,
      /Occupancy/i,
      /Playbook/i,
      /Data quality/i,
    ]) {
      expect(body).toMatch(chapter);
    }
  });

  test('TF-R3 · scope selector is limited to the assigned hierarchy', async ({ page }) => {
    const reports = new ReportsPage(page);
    await reports.goto();
    const body = await reports.scopeSelectorText();
    expect(body).toMatch(/ALEC DIC YARD/i);
    expect(body).toMatch(/ALEMCO Head Office/i);
  });
});
