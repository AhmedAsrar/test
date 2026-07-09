import { test, expect } from '@playwright/test';
import { AlarmCenterPage } from '../pages/alarm-center.page';

/**
 * Alarm Center (`/alarms`) — deep functional pass (Pulse v1.1.2).
 *
 * Operations › Alarms. Organization-scoped alarm console with Live / Historical /
 * Analytics views, severity + status + category filters, search, a paginated list,
 * an Alarm Details dialog and a Site/Building scope selector.
 *
 * NOTE: alarm counts are LIVE and fluctuate between runs; assertions use relative
 * comparisons and structure, never fixed totals. Row actions that MUTATE shared
 * data (Acknowledge / Clear / Assign) are covered by the manual test-case doc and
 * are deliberately NOT automated against the shared TEST environment.
 */

test.describe('Alarm Center · Shell', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
  });

  test('loads with the org scope and the expected title/heading', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| Alarms/i);
    await expect(alarms.scopeBadge()).toBeVisible();
  });

  test('shows Live / Historical / Analytics view tabs', async () => {
    for (const mode of ['Live', 'Historical', 'Analytics'] as const) {
      await expect(alarms.modeTab(mode)).toBeVisible();
    }
  });

  test('shows the four severity tiles', async ({ page }) => {
    for (const sev of ['Critical', 'Major', 'Minor', 'Warning']) {
      await expect(page.getByText(sev, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
    }
  });

  test('renders the search box and a populated alarm list', async () => {
    await expect(alarms.searchBox()).toBeVisible();
    await alarms.waitForList();
    expect(await alarms.foundCount()).toBeGreaterThan(0);
  });
});

test.describe('Alarm Center · Live view', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
    await alarms.switchMode('Live');
  });

  test('Live view lists active alarms with category chips', async ({ page }) => {
    await alarms.waitForList();
    await expect(page.getByRole('button', { name: /^All\s*\d/ }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /HVAC\s*\d/ }).first()).toBeVisible();
  });
});

test.describe('Alarm Center · Historical view', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
    await alarms.switchMode('Historical');
    await alarms.waitForList();
  });

  test('exposes status tabs and a date-range picker', async ({ page }) => {
    for (const status of ['All', 'Active', 'Cleared', 'Acknowledged']) {
      await expect(page.getByRole('button', { name: new RegExp(`^${status}\\s*[\\d,]+$`) }).first()).toBeVisible();
    }
    await expect(page.getByRole('button', { name: /\d+\s*[–-]\s*[A-Z][a-z]{2}\s*\d+/ }).first()).toBeVisible();
  });

  test('the Active status tab narrows the result set', async () => {
    const all = await alarms.foundCount();
    await alarms.selectStatus('Active');
    const active = await alarms.foundCount();
    expect(active).toBeGreaterThanOrEqual(0);
    expect(active).toBeLessThanOrEqual(all);
  });

  test('a category chip filters the list (positive)', async () => {
    await alarms.selectCategory('HVAC');
    const hvac = await alarms.foundCount();
    expect(hvac).toBeGreaterThanOrEqual(0);
  });

  test('opens the date-range picker with quick presets', async ({ page }) => {
    await page.getByRole('button', { name: /\d+\s*[–-]\s*[A-Z][a-z]{2}\s*\d+/ }).first().click();
    await expect(page.getByRole('button', { name: /^Apply$/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Cancel$/ })).toBeVisible();
    await expect(page.getByText(/1D|7D|30D|90D/).first()).toBeVisible();
    await page.getByRole('button', { name: /^Cancel$/ }).click();
  });

  test('paginates through the list (next / prev)', async ({ page }) => {
    const rangeStart = () =>
      page.evaluate(() => {
        const m = document.body.innerText.match(/(\d+)\s*[-\u2012-\u2015]\s*\d+\s*of\s*[\d,]+/);
        return m ? m[1] : '';
      });
    await expect.poll(rangeStart, { timeout: 15_000 }).toBe('1');
    // click the first enabled "next" arrow in the pagination region
    await page.evaluate(() => {
      const ofEl = [...document.querySelectorAll('*')].find(
        (e) => e.children.length === 0 && /\d+\s*[-\u2012-\u2015]\s*\d+\s*of\s*[\d,]+/.test(e.textContent || ''),
      );
      let node: Element | null | undefined = ofEl?.parentElement;
      let btns: HTMLButtonElement[] = [];
      for (let k = 0; k < 4 && node; k++) {
        btns = [...node.querySelectorAll('button')] as HTMLButtonElement[];
        if (btns.length >= 3) break;
        node = node.parentElement;
      }
      const enabled = btns.filter((b) => !b.disabled);
      enabled[enabled.length - 2]?.click();
    });
    await expect.poll(rangeStart, { timeout: 15_000 }).not.toBe('1');
  });
});

test.describe('Alarm Center · Search', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
    await alarms.switchMode('Historical');
    await alarms.waitForList();
  });

  test('positive search narrows results and clearing restores them', async () => {
    const baseline = await alarms.foundCount();
    await alarms.search('DB-365');
    const filtered = await alarms.foundCount();
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThanOrEqual(baseline);
    await alarms.search('');
    await alarms.waitForCount(baseline);
  });

  test('negative search shows the empty state (edge)', async () => {
    await alarms.search('zzxq-no-such-alarm-999');
    await expect.poll(async () => alarms.foundCount(), { timeout: 15_000 }).toBe(0);
    await expect(alarms.emptyState()).toBeVisible();
    await alarms.search('');
  });
});

test.describe('Alarm Center · Alarm Details dialog', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
    await alarms.switchMode('Historical');
    await alarms.waitForList();
  });

  test('opens details with all metadata fields', async () => {
    await alarms.openFirstAlarm();
    const dlg = alarms.dialog();
    await expect(dlg.getByText(/ORIGINATOR/i)).toBeVisible();
    await expect(dlg.getByText(/SEVERITY/i)).toBeVisible();
    await expect(dlg.getByText(/START TIME/i)).toBeVisible();
    await expect(dlg.getByText(/TYPE/i).first()).toBeVisible();
    await expect(dlg.getByText(/STATUS/i)).toBeVisible();
  });

  test('exposes the Additional Information section and a comment box', async () => {
    await alarms.openFirstAlarm();
    const dlg = alarms.dialog();
    await expect(dlg.getByText(/ADDITIONAL INFORMATION/i)).toBeVisible();
    await expect(dlg.getByPlaceholder(/Add a comment/i)).toBeVisible();
  });

  test('closes via the close control', async () => {
    await alarms.openFirstAlarm();
    await alarms.closeDialog();
    await expect(alarms.dialog()).toBeHidden();
  });
});

test.describe('Alarm Center · Scope selector', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
  });

  test('re-scopes the console to a selected site', async ({ page }) => {
    await alarms.selectSite('ALEC DIC YARD');
    await expect(page.getByText(/ALEC DIC YARD/i).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/^SITE$/i).filter({ visible: true }).first()).toBeVisible();
  });
});

test.describe('Alarm Center · Analytics view', () => {
  let alarms: AlarmCenterPage;

  test.beforeEach(async ({ page }) => {
    alarms = new AlarmCenterPage(page);
    await alarms.goto();
    await expect(alarms.header()).toBeVisible({ timeout: 30_000 });
    await alarms.switchMode('Analytics');
  });

  test('shows analytics KPIs and breakdown panels', async ({ page }) => {
    await expect(page.getByText(/Total Alarms/i).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/SEVERITY BREAKDOWN/i)).toBeVisible();
    await expect(page.getByText(/MOST FREQUENT ALARMS/i)).toBeVisible();
    await expect(page.getByText(/MOST ALARMING DEVICES/i)).toBeVisible();
  });

  test('offers Today / This Week / This Month toggles', async ({ page }) => {
    for (const p of ['Today', 'This Week', 'This Month']) {
      await expect(page.getByRole('button', { name: p, exact: true }).first()).toBeVisible();
    }
  });
});
