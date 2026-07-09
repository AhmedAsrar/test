import { test, expect } from '@playwright/test';
import { ROUTES } from '../data/routes';

/**
 * RBAC — Pulse v1.1.2 (Organization Admin).
 *
 * The Organization Admin must see the full hierarchy and every module. This spec
 * validates the "top of the tree" scope. Reduced-permission personas are tracked
 * in the test-case document (docs/Pulse_1.1.2_Test_Cases.md) — running them
 * requires provisioning scoped users, which must not mutate the shared TEST env.
 */
test.describe('RBAC · Organization Admin scope', () => {
  test('resource scope is stored as an organization-level grant', async ({ page }) => {
    await page.goto('/');
    const scope = await page.evaluate(() => ({
      accessLevel: localStorage.getItem('pulse-accessLevel'),
      resourceScope: localStorage.getItem('pulse-resourceScope'),
      organizationId: localStorage.getItem('pulse-organizationId'),
    }));
    expect(scope.organizationId, 'organization id present').toBeTruthy();
    expect(scope.resourceScope, 'resource scope present').toContain('organizations');
  });

  test('dashboard exposes the full portfolio (multiple sites & buildings)', async ({ page }) => {
    await page.goto(ROUTES.dashboard.path);
    await expect(page.getByText('Sites', { exact: true }).first()).toBeVisible();
    const sites = await page.evaluate(() => {
      const n = [...document.querySelectorAll('*')].find(
        (e) => e.children.length === 0 && e.textContent?.trim() === 'Sites',
      );
      return Number(n?.parentElement?.querySelector('*:last-child')?.textContent?.trim() || '0');
    });
    expect(sites).toBeGreaterThan(1);
  });

  test('admin can reach every governed module without an access-denied wall', async ({ page }) => {
    for (const route of [ROUTES.assetManagement, ROUTES.reports, ROUTES.users, ROUTES.roles, ROUTES.permissionMatrix]) {
      await page.goto(route.path);
      await expect(page).not.toHaveURL(/\/login/);
      await expect(page.getByText(/access denied|not authorized|forbidden/i)).toHaveCount(0);
    }
  });

  test('Permission Matrix confirms an Organization Admin column exists', async ({ page }) => {
    await page.goto(ROUTES.permissionMatrix.path);
    await expect(page.getByText(/ORGANIZATION ADMIN/i).first()).toBeVisible();
  });

  test('admin can open (but this suite never submits) role & user provisioning flows', async ({ page }) => {
    await page.goto(ROUTES.roles.path);
    await expect(page.getByRole('link', { name: /create new role/i })).toBeVisible();
    await page.goto(ROUTES.users.path);
    await expect(page.getByRole('link', { name: /invite user/i })).toBeVisible();
  });
});
