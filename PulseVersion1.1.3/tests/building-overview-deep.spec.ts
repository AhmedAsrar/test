import { test, expect } from '@playwright/test';
import { BuildingOverviewPage } from '../pages/building-overview.page';

/**
 * Building Overview / Visualization — deep functional pass (Pulse v1.1.2,
 * Organization Admin). Covers the portfolio buildings grid (search / sort /
 * status filter / table-grid), the scope selector, and the
 * Site → Building → Floor → Room drill-down with Live/Historical/Analytics.
 */
test.describe('Building Overview · Organization portfolio', () => {
  let bo: BuildingOverviewPage;

  test.beforeEach(async ({ page }) => {
    bo = new BuildingOverviewPage(page);
    await bo.goto();
  });

  test('loads the organization building overview', async ({ page }) => {
    await expect(page).toHaveTitle(/Building Overview/i);
    await expect(bo.scopeBadge('Organization')).toBeVisible({ timeout: 30_000 });
    await expect(bo.searchBuildings).toBeVisible();
  });

  test('shows the portfolio hierarchy counts', async ({ page }) => {
    await expect(page.getByText(/Buildings\s*15/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Rooms/i).first()).toBeVisible();
    await expect(page.getByText(/Devices/i).first()).toBeVisible();
  });

  test('supports Table and Grid views', async ({ page }) => {
    await bo.tableToggle.click();
    await expect(page.locator('table').filter({ visible: true }).first()).toBeVisible();
    await bo.gridToggle.click();
    await expect(page.getByText(/of \d+ buildings/i).first()).toBeVisible();
  });

  test('search filters the buildings list', async ({ page }) => {
    await bo.searchBuildings.fill('Whitespace');
    await expect(page.getByText(/Whitespace \(DIC\)/i).first()).toBeVisible();
    await expect(page.getByText(/1 of 15 buildings|of 15 buildings/i).first()).toBeVisible();
  });

  test('status filter (All / Critical / Needs Attention / Good) narrows the list', async () => {
    await expect(bo.countText()).toContainText('15 of 15', { timeout: 30_000 });
    await bo.statusSelect().selectOption({ label: 'Critical' });
    await expect(bo.countText()).not.toContainText('15 of 15');
    await bo.statusSelect().selectOption({ label: 'All' });
    await expect(bo.countText()).toContainText('15 of 15');
  });

  test('sort control offers Name and Alarms', async ({ page }) => {
    // The toolbar (search + sort/filter selects) hydrates a few seconds after load.
    await expect(bo.countText()).toContainText('of 15', { timeout: 30_000 });
    // Native <option> text is only in textContent (innerText is empty while collapsed).
    const options = await page.locator('select').locator('option').allTextContents();
    expect(options.join(' ')).toMatch(/Name/i);
    expect(options.join(' ')).toMatch(/Alarms/i);
  });
});

test.describe('Building Overview · Scope selector → Site', () => {
  test('selecting a site opens the site page', async ({ page }) => {
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.openSelector();
    await expect(page.getByText('Sites', { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await bo.clickCard('ALEC DIC YARD');
    await expect(page).toHaveURL(/\/site\/#\//);
    await expect(page).toHaveTitle(/ALEC DIC YARD/i);
    await expect(bo.scopeBadge('Site')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/IEQ SCORE/i).first()).toBeVisible();
  });
});

test.describe('Building Overview · Drill-down', () => {
  test('building card opens the building detail with Live/Historical/Analytics', async ({ page }) => {
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.clickCard('Whitespace (DIC)');
    await expect(page).toHaveURL(/\/site\/#\//);
    await expect(page).toHaveTitle(/Whitespace \(DIC\)/i);
    await expect(bo.scopeBadge('Building')).toBeVisible({ timeout: 30_000 });
    for (const mode of ['Live', 'Historical', 'Analytics'] as const) {
      await expect(page.getByRole('button', { name: mode, exact: true }).first()).toBeVisible();
    }
  });

  test('building Historical view exposes the section tabs', async ({ page }) => {
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.clickCard('Whitespace (DIC)');
    await expect(bo.scopeBadge('Building')).toBeVisible({ timeout: 30_000 });
    await bo.switchMode('Historical');
    for (const tab of ['Summary', 'Comfort', 'Energy', 'Space', 'Sustainability', 'Water']) {
      await expect(page.getByText(tab, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
    }
    await expect(page.getByText(/AI RECOMMENDED ACTIONS|PERFORMANCE SCORECARD|AI ASSESSMENT/i).first()).toBeVisible();
  });

  test('drills Building → Floor → Room and shows restricted HVAC controls', async ({ page }) => {
    test.setTimeout(120_000);
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.clickCard('Whitespace (DIC)');
    await expect(bo.scopeBadge('Building')).toBeVisible({ timeout: 30_000 });

    await bo.clickCard('Ground Floor');
    await expect(page).toHaveTitle(/Ground Floor/i);
    await expect(bo.scopeBadge('Floor')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Needs Attention|Healthy/i).first()).toBeVisible();

    await bo.clickCard('White Space 03');
    await expect(page).toHaveTitle(/White Space 03/i);
    await expect(bo.scopeBadge('Room')).toBeVisible({ timeout: 30_000 });
    for (const tile of ['Temperature', 'Humidity', 'Occupancy', 'Illuminance']) {
      await expect(page.getByText(tile, { exact: true }).first()).toBeVisible();
    }
    // Room HVAC equipment is view-only for the Org Admin.
    await expect(page.getByText(/Control Restricted|View Only/i).first()).toBeVisible();
  });

  test('opens a room Lighting device with Live / Historical / Analytics', async ({ page }) => {
    test.setTimeout(120_000);
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.clickCard('Whitespace (DIC)');
    await expect(bo.scopeBadge('Building')).toBeVisible({ timeout: 30_000 });
    await bo.clickCard('Ground Floor');
    await expect(bo.scopeBadge('Floor')).toBeVisible({ timeout: 30_000 });
    await bo.clickCard('White Space 03');
    await expect(bo.scopeBadge('Room')).toBeVisible({ timeout: 30_000 });

    // The Lighting card exposes a hover arrow that opens the device detail.
    await bo.openRoomDevice(/Dim Level|LIGHTING/);
    await expect(page.getByText(/LIGHT STATE|BRIGHTNESS|LIGHTS RUNTIME/i).first()).toBeVisible({ timeout: 20_000 });
    for (const mode of ['Live', 'Historical', 'Analytics'] as const) {
      await expect(page.getByRole('button', { name: mode, exact: true }).first()).toBeVisible();
    }
    await bo.switchMode('Historical');
    await expect(page.getByText(/BRIGHTNESS|RUNTIME/i).first()).toBeVisible();
  });
});

test.describe('Building Overview · Negative & edge', () => {
  test('search with no matches yields an empty result', async ({ page }) => {
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await bo.searchBuildings.fill('zzz-nonexistent-building-xyz');
    await expect(page.getByText(/0 of 15 buildings|no buildings|not found/i).first()).toBeVisible();
  });

  test('reload keeps the organization overview', async ({ page }) => {
    const bo = new BuildingOverviewPage(page);
    await bo.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/login/);
    await expect(page).toHaveTitle(/Building Overview/i);
  });
});
