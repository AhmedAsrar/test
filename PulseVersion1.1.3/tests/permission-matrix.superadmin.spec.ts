import { test, expect, request as pwRequest, Page } from '@playwright/test';

/**
 * Permission Matrix suite (Super Admin) — read-only modules × roles grid at
 * `/settings/roles/permission-matrix`.
 *
 * Runs under the `superadmin` project (storageState = superadmin.json).
 */

const MATRIX = '/settings/roles/permission-matrix';

const bodyText = (page: Page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

async function gotoMatrix(page: Page): Promise<void> {
  await page.goto(MATRIX);
  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByRole('heading', { name: /Permission Matrix/i })).toBeVisible({
    timeout: 30_000,
  });
  // Wait for the grid data itself to render (permission fractions like 5/5 only
  // appear once the roles/modules have loaded).
  await expect
    .poll(async () => /\b\d+\/\d+\b/.test(await bodyText(page)), { timeout: 30_000 })
    .toBe(true);
}

/** The header-row text (everything before the first module row). */
async function headerSegment(page: Page): Promise<string> {
  const body = await bodyText(page);
  const idx = body.search(/\bBuilding\s+\d+ actions/i);
  return idx > 0 ? body.slice(0, idx) : body;
}

test.describe('Permission Matrix — structure', () => {
  test('PM-01 · page loads with heading and summary', async ({ page }) => {
    await gotoMatrix(page);
    const body = await bodyText(page);
    expect(body).toMatch(/Permission Matrix/i);
    expect(body).toMatch(/\d+ roles? · \d+ modules?/i);
  });

  test('PM-02 · all core module rows render', async ({ page }) => {
    await gotoMatrix(page);
    const body = await bodyText(page);
    for (const mod of ['Building', 'Floor', 'Room', 'Device', 'Maintenance', 'Alarms', 'Role Management']) {
      expect(body).toMatch(new RegExp(`${mod}\\s+\\d+ actions`, 'i'));
    }
  });

  test('PM-03 · role columns render', async ({ page }) => {
    await gotoMatrix(page);
    const header = await headerSegment(page);
    for (const role of ['Organization Admin', 'Security', 'Executive', 'Facility Manager']) {
      expect(header, `role column "${role}" should be in the header`).toMatch(
        new RegExp(role, 'i'),
      );
    }
  });

  test('PM-04 · permission cells show N/M fractions', async ({ page }) => {
    await gotoMatrix(page);
    const body = await bodyText(page);
    expect(body).toMatch(/\b\d+\/\d+\b/); // at least one fraction like 5/5, 0/5
  });

  test('PM-10 · role grid overflows and is horizontally scrollable', async ({ page }) => {
    await gotoMatrix(page);
    const overflow = await page.evaluate(() =>
      Array.from(document.querySelectorAll('*')).some(
        (el) => (el as HTMLElement).scrollWidth - (el as HTMLElement).clientWidth > 200,
      ),
    );
    expect(overflow).toBeTruthy();
  });
});

test.describe('Permission Matrix — search', () => {
  test('PM-05 · search filters the module rows', async ({ page }) => {
    await gotoMatrix(page);
    const search = page.getByPlaceholder(/Search modules/i);
    await search.fill('Building');
    await expect.poll(async () => {
      const body = await bodyText(page);
      return /Building\s+\d+ actions/i.test(body) && !/Alarms\s+\d+ actions/i.test(body);
    }, { timeout: 15_000 }).toBe(true);
  });

  test('PM-06 · search with no match shows no module rows', async ({ page }) => {
    await gotoMatrix(page);
    const search = page.getByPlaceholder(/Search modules/i);
    await search.fill('zzzzznomatch');
    await expect.poll(async () => {
      const body = await bodyText(page);
      return !/\b\w+\s+\d+ actions/i.test(body);
    }, { timeout: 15_000 }).toBe(true);
  });

  test('PM-07 · search is case-insensitive', async ({ page }) => {
    await gotoMatrix(page);
    const search = page.getByPlaceholder(/Search modules/i);
    await search.fill('alarms');
    await expect.poll(async () => /Alarms\s+\d+ actions/i.test(await bodyText(page)), {
      timeout: 15_000,
    }).toBe(true);
  });
});

test.describe('Permission Matrix — API', () => {
  test('PM-09 · matrix API returns roles + modules', async ({ page }) => {
    await page.goto(MATRIX);
    const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
    expect(token).toBeTruthy();
    const ctx = await pwRequest.newContext();
    const res = await ctx.get('https://test.be.alt-pulse.com/api/roles/permission-matrix', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    const roles = json.roles || json.data || [];
    expect(Array.isArray(roles)).toBeTruthy();
    expect(roles.length).toBeGreaterThan(0);
    await ctx.dispose();
  });
});

test.describe('Permission Matrix — BUG-17 (duplicate seeded roles)', () => {
  test('PM-08 · role columns should be unique (no per-org duplicates)', async ({ page }) => {
    test.fail(true, 'BUG-17: seeded roles are duplicated per organisation');
    await gotoMatrix(page);
    const header = (await headerSegment(page)).toUpperCase();
    // "Organization Admin" is a seeded role that should appear exactly once.
    const orgAdminCount = (header.match(/ORGANIZATION ADMIN/g) || []).length;
    expect(orgAdminCount).toBe(1);
  });
});
