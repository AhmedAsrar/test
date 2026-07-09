import { test, expect } from '@playwright/test';

/**
 * Permission Matrix — ACCESS CONTROL (as Org Admin).
 *
 * Runs under the `authenticated` project (storageState = Org Admin session).
 * A non-Super-Admin must NOT be able to reach the Super-Admin Permission Matrix.
 * This is currently violated (BUG-18: Broken Access Control), so the check is
 * marked `test.fail()` — it stays green while the bug is open and will flag when
 * the route/API are properly guarded.
 */
test.describe('Permission Matrix — access control (Org Admin)', () => {
  test('PMA-01 · Org Admin should be blocked from the Permission Matrix', async ({ page }) => {
    test.fail(true, 'BUG-18: Org Admin can open the Super-Admin Permission Matrix by direct URL');
    await page.goto('/settings/roles/permission-matrix/');
    await page.waitForLoadState('domcontentloaded');
    // Give the matrix time to load, then read the page text once.
    await page.waitForTimeout(7000);
    const body = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
    // Expected (when fixed): a non-Super-Admin must NOT see the matrix. Under
    // BUG-18 the "N roles · N modules" summary IS present, so this fails.
    expect(body).not.toMatch(/\d+\s*roles?\s*·\s*\d+\s*modules?/i);
  });

  test('PMA-02 · matrix API should reject the Org Admin token', async ({ page }) => {
    test.fail(true, 'BUG-18: /api/roles/permission-matrix returns 200 for a non-Super-Admin');
    await page.goto('/');
    const token = await page.evaluate(() => localStorage.getItem('jwt_token'));
    const res = await page.request.get(
      'https://test.be.alt-pulse.com/api/roles/permission-matrix',
      { headers: { Authorization: `Bearer ${token}` } },
    );
    // Expected (when fixed): 401/403 for a non-Super-Admin.
    expect([401, 403]).toContain(res.status());
  });
});

/**
 * Systemic access-control audit (BUG-18) — most Super-Admin routes load for an
 * Org Admin, while only Audit Log is correctly guarded. Each unguarded route is
 * marked `test.fail()` (it should be blocked); Audit Log is a positive check
 * that the guard works.
 */
test.describe('Super-Admin route access control (Org Admin)', () => {
  const unguarded = [
    '/settings/roles/permission-matrix/',
    '/settings/roles/',
    '/settings/roles/workflow/',
    '/settings/users/',
    '/systemintegrator/',
  ];

  for (const route of unguarded) {
    test(`PMA-R · ${route} should be blocked for Org Admin`, async ({ page }) => {
      test.fail(true, `BUG-18: ${route} loads for a non-Super-Admin`);
      await page.goto(route);
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(6000);
      const body = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
      // Expected (when fixed): the "403 — Access Denied" page (like Audit Log).
      expect(body).toMatch(/Access Denied|do not have permission/i);
    });
  }

  test('PMA-AL · Audit Log is correctly guarded (403 Access Denied)', async ({ page }) => {
    await page.goto('/settings/audit-log/');
    await page.waitForLoadState('domcontentloaded');
    await expect
      .poll(async () => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' '), {
        timeout: 15_000,
      })
      .toMatch(/Access Denied|do not have permission/i);
  });
});

