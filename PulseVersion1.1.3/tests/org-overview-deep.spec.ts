import { test, expect } from '@playwright/test';
import { OrgOverviewPage } from '../pages/org-overview.page';

/**
 * Org Overview (`/org-overview`) — deep functional pass (Pulse v1.1.2).
 * The organization analytics landing page: Live / Historical / Analytics, IEQ
 * gauge, sustainability totals, site listing, active alarms and the site map.
 */
test.describe('Org Overview · Shell', () => {
  let org: OrgOverviewPage;

  test.beforeEach(async ({ page }) => {
    org = new OrgOverviewPage(page);
    await org.goto();
  });

  test('loads the organization overview', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| ALEC/i);
    await expect(org.scopeBadge()).toBeVisible({ timeout: 30_000 });
  });

  test('shows the hierarchy counts', async ({ page }) => {
    for (const label of ['Sites', 'Buildings', 'Floors', 'Rooms']) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    }
  });

  test('shows the IEQ gauge and sustainability totals', async () => {
    await expect(org.section(/ORGANIZATION IEQ SCORE/i)).toBeVisible({ timeout: 30_000 });
    await expect(org.section(/TOTAL ENERGY CONSUMPTION/i)).toBeVisible();
    await expect(org.section(/TOTAL WATER CONSUMPTION/i)).toBeVisible();
    await expect(org.section(/CO₂ EMISSIONS/i)).toBeVisible();
  });

  test('renders the Site Listing, Active Alarms and map', async ({ page }) => {
    await expect(org.section(/SITE LISTING/i)).toBeVisible({ timeout: 30_000 });
    await expect(org.section(/ACTIVE ALARMS/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /zoom in/i })).toBeVisible();
  });
});

test.describe('Org Overview · View modes', () => {
  let org: OrgOverviewPage;

  test.beforeEach(async ({ page }) => {
    org = new OrgOverviewPage(page);
    await org.goto();
    await expect(org.scopeBadge()).toBeVisible({ timeout: 30_000 });
  });

  test('exposes Live / Historical / Analytics', async () => {
    for (const mode of ['Live', 'Historical', 'Analytics'] as const) {
      await expect(org.modeTab(mode)).toBeVisible();
    }
  });

  test('Historical view shows charts and a date range', async ({ page }) => {
    await org.switchMode('Historical');
    await expect(page.locator('svg, canvas').first()).toBeVisible();
    await expect(page.getByText(/Viewing|Jun \d+/i).first()).toBeVisible({ timeout: 20_000 });
  });

  test('Analytics view offers Today / This Week / This Month', async ({ page }) => {
    await org.switchMode('Analytics');
    await expect(page.getByRole('button', { name: 'This Week', exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('button', { name: 'This Month', exact: true })).toBeVisible();
  });
});

test.describe('Org Overview · Navigation', () => {
  test('Site Listing opens a site page', async ({ page }) => {
    const org = new OrgOverviewPage(page);
    await org.goto();
    await expect(org.scopeBadge()).toBeVisible({ timeout: 30_000 });
    await org.openSite('ALEC DIC YARD');
    await expect(page).toHaveURL(/\/site\/#\//);
    await expect(page).toHaveTitle(/ALEC DIC YARD/i);
  });

  test('Active Alarms panel exposes severity filters and acknowledge', async ({ page }) => {
    const org = new OrgOverviewPage(page);
    await org.goto();
    await expect(org.section(/ACTIVE ALARMS/i)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Critical/i).first()).toBeVisible();
    await expect(page.getByText(/Major/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Acknowledge/i }).first()).toBeVisible();
  });
});

test.describe('Org Overview · Edge', () => {
  test('reload keeps the organization overview', async ({ page }) => {
    const org = new OrgOverviewPage(page);
    await org.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/login/);
    await expect(page).toHaveTitle(/Pulse \| ALEC/i);
  });
});
