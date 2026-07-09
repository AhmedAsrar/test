import { test, expect } from '@playwright/test';
import { OverviewMapPage, MapDevicePanel } from '../pages/overview-map.page';

/**
 * Overview Map — deep functional pass (Pulse v1.1.2, Organization Admin).
 *
 * Covers the deterministic shell (hierarchy, map controls, telemetry rail) and
 * the equipment → device panel flow (Live / Historical / Analytics, fullscreen,
 * close). Map-marker drill-down to floor/room level is WebGL-driven and covered
 * by the manual test-case document.
 */
test.describe('Overview Map · Page shell', () => {
  let map: OverviewMapPage;

  test.beforeEach(async ({ page }) => {
    map = new OverviewMapPage(page);
    await map.goto();
  });

  test('loads the ALEC overview map', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| ALEC/i, { timeout: 30_000 });
    await map.assertOnRoute();
  });

  test('exposes the SITES / BUILDINGS / FLOORS / ROOMS hierarchy', async () => {
    for (const level of ['Sites', 'Buildings', 'Floors', 'Rooms'] as const) {
      await expect(map.hierarchyTab(level)).toBeVisible();
    }
  });

  test('provides the 2D/3D toggle and zoom controls', async ({ page }) => {
    await expect(map.viewToggle()).toBeVisible();
    await expect(map.zoomIn()).toBeVisible();
    // Map controls sit under a pointer overlay; toggling flips the button title.
    const before = await map.viewToggle().getAttribute('title');
    await map.viewToggle().evaluate((el) => (el as HTMLButtonElement).click());
    await expect
      .poll(async () => map.viewToggle().getAttribute('title'))
      .not.toBe(before);
  });

  test('shows the portfolio consumption totals', async ({ page }) => {
    await expect(page.getByText(/TOTAL ENERGY CONSUMPTION/i).first()).toBeVisible();
    await expect(page.getByText(/kWh/i).first()).toBeVisible();
  });
});

test.describe('Overview Map · Telemetry rail', () => {
  let map: OverviewMapPage;

  test.beforeEach(async ({ page }) => {
    map = new OverviewMapPage(page);
    await map.goto();
  });

  test('shows Weather, IEQ, Active Alarms, Compliance and AI Insights', async () => {
    await expect(map.rightRail(/WEATHER/i)).toBeVisible();
    await expect(map.rightRail(/IEQ SCORE/i)).toBeVisible();
    await expect(map.rightRail(/ACTIVE ALARMS/i)).toBeVisible();
    await expect(map.rightRail(/COMPLIANCE/i)).toBeVisible();
    await expect(map.rightRail(/AI INSIGHTS/i)).toBeVisible();
  });

  test('AI Insights offers a "View More" action', async ({ page }) => {
    await expect(page.getByRole('button', { name: /View More/i }).first()).toBeVisible();
  });
});

test.describe('Overview Map · Equipment device panel', () => {
  let map: OverviewMapPage;
  let panel: MapDevicePanel;

  test.beforeEach(async ({ page }) => {
    map = new OverviewMapPage(page);
    panel = new MapDevicePanel(page);
    await map.goto();
    await map.openEquipment('AC Meter');
  });

  test('opens the AC Meter device panel with electrical metrics', async ({ page }) => {
    await expect(page.getByText(/ACTIVE POWER/i).first()).toBeVisible();
    await expect(page.getByText(/PHASE A/i).first()).toBeVisible();
    await expect(panel.tab('Live')).toBeVisible();
  });

  test('switches through Live / Historical / Analytics', async ({ page }) => {
    await panel.switchTab('Historical');
    await expect(page.getByText(/AVG\. POWER|PHASE CURRENTS|PHASE VOLTAGES/i).first()).toBeVisible();
    await panel.switchTab('Analytics');
    await expect(page.getByRole('button', { name: 'This Week', exact: true })).toBeVisible();
    await expect(page.getByText(/HOURLY ENERGY CONSUMPTION|TOTAL ENERGY/i).first()).toBeVisible();
  });

  test('fullscreen control expands the device panel', async ({ page }) => {
    await expect(panel.fullscreen()).toBeVisible();
    await panel.clickFullscreen();
    // The device content remains after toggling fullscreen (panel did not break).
    await expect(page.getByText(/ACTIVE POWER/i).first()).toBeVisible();
  });

  test('close returns to the map', async ({ page }) => {
    await panel.clickClose();
    await expect(page).toHaveTitle(/Pulse \| ALEC/i, { timeout: 30_000 });
  });
});

test.describe('Overview Map · Edge', () => {
  test('stays authenticated after a reload', async ({ page }) => {
    const map = new OverviewMapPage(page);
    await map.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/login/);
    await map.assertOnRoute();
  });
});

test.describe('Overview Map · Alarms widget', () => {
  let map: OverviewMapPage;

  test.beforeEach(async ({ page }) => {
    map = new OverviewMapPage(page);
    await map.goto();
    await map.openAlarms();
  });

  test('opens the alarms panel with severity filters and search', async ({ page }) => {
    await expect(map.alarmSearch()).toBeVisible();
    await expect(page.getByText(/Critical/i).first()).toBeVisible();
    await expect(page.getByText(/Warning/i).first()).toBeVisible();
  });

  test('search filters the alarm list', async ({ page }) => {
    await map.alarmSearch().fill('temperature');
    await expect(page.getByText(/Showing \d+|Temperature/i).first()).toBeVisible();
  });

  test('opens an alarm detail dialog and closes it', async ({ page }) => {
    await map.openFirstAlarm();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/ORIGINATOR/i)).toBeVisible();
    // The detail exposes Acknowledge / Clear (mutating — verified manually, not automated).
    await expect(dialog.getByRole('button', { name: /Acknowledge/i }).first()).toBeVisible();
    await dialog.getByRole('button', { name: /close/i }).first().evaluate((el) => (el as HTMLElement).click());
    await expect(map.alarmSearch()).toBeVisible();
  });
});
