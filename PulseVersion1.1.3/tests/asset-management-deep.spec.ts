import { test, expect } from '@playwright/test';
import { AssetManagementPage, DeviceListPage, DeviceDetailPage } from '../pages/asset-management.page';

/**
 * Asset Management — deep functional pass (Pulse v1.1.2, Organization Admin).
 * Covers: organization overview, scope selector, equipment device lists
 * (table/grid/search/pagination) and single device detail (Live / Historical /
 * Analytics), plus negative & edge cases.
 */
test.describe('Asset Management · Organization overview', () => {
  let am: AssetManagementPage;

  test.beforeEach(async ({ page }) => {
    am = new AssetManagementPage(page);
    await am.goto();
  });

  test('loads the organization asset overview', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Asset Management/i })).toBeVisible();
    await expect(am.scopeBadge('Organization')).toBeVisible();
  });

  test('shows the health, BMS and security equipment sections', async () => {
    // The asset overview fetches fleet data asynchronously (page-speed not yet optimised).
    await expect(am.section(/OVERALL HEALTH/i)).toBeVisible({ timeout: 30_000 });
    await expect(am.section(/BMS EQUIPMENT/i)).toBeVisible({ timeout: 30_000 });
    await expect(am.section(/SECURITY EQUIPMENT/i)).toBeVisible({ timeout: 30_000 });
  });

  test('shows the BMS and security equipment cards', async ({ page }) => {
    // Card names render mixed-case in the DOM (CSS uppercases them visually).
    for (const eq of ['HVAC', 'Occupancy Sensor', 'Access Control']) {
      await expect(
        page.getByText(new RegExp(`^${eq}$`, 'i')).filter({ visible: true }).first(),
      ).toBeVisible({ timeout: 30_000 });
    }
  });

  test('renders the buildings carousel and site map', async ({ page }) => {
    await expect(page.getByRole('button', { name: /next slide/i })).toBeVisible();
    await expect(am.section(/BUILDINGS/i)).toBeVisible();
  });
});

test.describe('Asset Management · Scope selector', () => {
  test('opens the selector with Sites/Buildings tabs and a search box', async ({ page }) => {
    const am = new AssetManagementPage(page);
    await am.goto();
    await am.openSelector();
    await expect(page.getByText('Sites', { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText('Buildings', { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByPlaceholder(/search sites/i)).toBeVisible();
  });

  test('selecting a site switches the page to SITE scope', async ({ page }) => {
    const am = new AssetManagementPage(page);
    await am.goto();
    await am.openSelector();
    await am.pickFromSelector('ALEC DIC YARD');
    await expect(am.scopeBadge('Site')).toBeVisible();
    await expect(page.getByText(/ALEC DIC YARD/i).first()).toBeVisible();
  });
});

test.describe('Asset Management · Device list', () => {
  test('an equipment card opens its device list', async ({ page }) => {
    const am = new AssetManagementPage(page);
    await am.goto();
    await am.openEquipment('HVAC');
    await expect(page).toHaveURL(/type=HVAC/);
    await expect(page).toHaveTitle(/Pulse \| HVAC/i);
  });

  test('Table view exposes the expected columns and pagination', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    const list = new DeviceListPage(page);
    await list.openTable();
    for (const col of ['Status', 'Device Name', 'Site', 'Building', 'Floor', 'Type']) {
      await expect(page.getByRole('columnheader', { name: col, exact: true })).toBeVisible();
    }
    await expect(page.getByText(/Per page:/i)).toBeVisible();
    await expect(page.getByText(/of \d+ devices/).first()).toBeVisible();
  });

  test('supports switching between Grid and Table views', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    const list = new DeviceListPage(page);
    await list.openTable();
    await expect(list.table()).toBeVisible();
    await list.gridToggle.click();
    await expect(page.getByText(/Needs Attention|Healthy/i).first()).toBeVisible();
  });

  test('search filters the device list down', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    const list = new DeviceListPage(page);
    await list.openTable();
    const total = parseInt((await list.resultCount().innerText()).match(/of (\d+)/)![1], 10);
    await list.search.fill('Collab');
    await expect.poll(async () => parseInt(await list.resultCount().innerText(), 10)).toBeLessThan(total);
  });

  test('search with no matches yields zero results', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    const list = new DeviceListPage(page);
    await list.openTable();
    await list.search.fill('zzz-nonexistent-xyz-999');
    await expect(page.getByText(/0 of \d+ devices|no devices|not found/i).filter({ visible: true }).first()).toBeVisible();
  });
});

test.describe('Asset Management · Device detail', () => {
  test('opens a device detail with Live / Historical / Analytics tabs', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    await new DeviceListPage(page).openTable();
    await page.locator('tbody tr').first().click();
    await expect(page).toHaveURL(/device=/);

    const detail = new DeviceDetailPage(page);
    await detail.switchTo('Historical');
    await expect(page.getByText(/Ambient|Target Temperature|Fan Speed|Dew Point/i).first()).toBeVisible();

    await detail.switchTo('Analytics');
    await expect(page.getByRole('button', { name: 'This Week', exact: true })).toBeVisible();
    await expect(page.getByText(/AI ANOMALY REPORT|HOURLY AVERAGE/i).filter({ visible: true }).first()).toBeVisible();
  });

  test('exposes HVAC Speed/Mode controls in a restricted (view-only) state', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    await new DeviceListPage(page).openTable();
    await page.locator('tbody tr').first().click();
    await expect(page).toHaveURL(/device=/);
    await expect(page.getByRole('button', { name: 'Off', exact: true }).first()).toBeVisible();
    await expect(page.getByText(/Control Restricted|View Only/i).filter({ visible: true }).first()).toBeVisible();
  });

  test('back button returns from the device detail to the list', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    await new DeviceListPage(page).openTable();
    await page.locator('tbody tr').first().click();
    await expect(page).toHaveURL(/device=/);
    await new DeviceDetailPage(page).back().click();
    await expect(page).toHaveURL(/type=HVAC(?!.*device=)/);
  });
});

test.describe('Asset Management · Negative & edge', () => {
  test('unknown equipment type does not crash the page', async ({ page }) => {
    await page.goto('/asset-management/?type=NOPE-INVALID');
    await expect(page.locator('body')).toBeVisible();
    await expect(page).not.toHaveURL(/login/);
  });

  test('reload preserves the equipment type scope', async ({ page }) => {
    await page.goto('/asset-management/?type=HVAC');
    await page.reload();
    await expect(page).toHaveURL(/type=HVAC/);
    await expect(page).toHaveTitle(/HVAC/i);
  });
});
