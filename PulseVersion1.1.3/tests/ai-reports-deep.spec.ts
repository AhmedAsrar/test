import { test, expect } from '@playwright/test';
import { AiReportPage } from '../pages/ai-report.page';

/**
 * AI Reports — AI Performance Report (`/reports`) deep pass (Pulse v1.1.2).
 * Reached from the sidebar "AI & Intelligence → AI reports".
 */
test.describe('AI Reports · Report shell', () => {
  let report: AiReportPage;

  test.beforeEach(async ({ page }) => {
    report = new AiReportPage(page);
    await report.goto();
  });

  test('loads the AI Performance Report at building level', async ({ page }) => {
    await expect(page).toHaveTitle(/AI Performance Report/i);
    await expect(report.section(/AI Performance Report/i)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/SCORE/i).first()).toBeVisible();
  });

  test('exposes the chapter tabs (Briefing … Data quality)', async ({ page }) => {
    for (const tab of ['Briefing', 'Action priority', 'Thermal & air', 'Energy', 'Occupancy', 'Playbook', 'Data quality']) {
      await expect(page.getByText(tab, { exact: false }).filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
    }
  });

  test('renders the report body sections', async () => {
    await expect(report.section(/EXECUTIVE BRIEFING/i)).toBeVisible({ timeout: 30_000 });
    await expect(report.section(/THERMAL COMFORT/i)).toBeVisible();
    await expect(report.section(/SPACE UTILIZATION/i)).toBeVisible();
    await expect(report.section(/ENERGY EFFICIENCY/i)).toBeVisible();
    await expect(report.section(/EVIDENCE/i)).toBeVisible();
    await expect(report.section(/BENCHMARK/i)).toBeVisible();
  });

  test('offers a Building / Floor level toggle', async ({ page }) => {
    await expect(report.levelToggle('Building')).toBeVisible({ timeout: 30_000 });
    await expect(report.levelToggle('Floor')).toBeVisible();
    await report.levelToggle('Floor').click();
    await expect(page).toHaveTitle(/- .*Floor.*AI Performance Report/i, { timeout: 20_000 });
  });
});

test.describe('AI Reports · Scope selector', () => {
  let report: AiReportPage;

  test.beforeEach(async ({ page }) => {
    report = new AiReportPage(page);
    await report.goto();
    await expect(report.section(/AI Performance Report/i)).toBeVisible({ timeout: 30_000 });
  });

  test('selector lists Sites and Buildings', async () => {
    await report.openSelector();
    await expect(report.page.getByText('Sites', { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(report.page.getByText('Buildings', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  });

  test('selecting another building updates the report', async ({ page }) => {
    await report.openSelector();
    await report.pickOption('Whitespace (DIC)');
    await expect(page).toHaveTitle(/Whitespace \(DIC\).*AI Performance Report/i, { timeout: 20_000 });
  });

  /**
   * BUG-1: the selector provides no way to switch organizations (no
   * "Organizations" tab). Documents the current behaviour; when multi-org ships
   * this expectation should be revisited.
   */
  test('[BUG-1] selector has no Organizations option (multi-org WIP)', async () => {
    await report.openSelector();
    await expect(report.page.getByText('Organizations', { exact: true })).toHaveCount(0);
  });
});

test.describe('AI Reports · Edge', () => {
  test('reload keeps the report', async ({ page }) => {
    const report = new AiReportPage(page);
    await report.goto();
    await page.reload();
    await expect(page).not.toHaveURL(/login/);
    await expect(page).toHaveTitle(/AI Performance Report/i);
  });
});
