import { test, expect } from '@playwright/test';
import { RoleManagementPage } from '../pages/settings.page';

/**
 * Settings · Role Management (`/settings/roles`) — Pulse v1.1.2.
 *
 * Safety: the Create-Role flow is opened and validated but never submitted
 * against the shared TEST environment.
 */
test.describe('Settings · Role Management', () => {
  let roles: RoleManagementPage;

  test.beforeEach(async ({ page }) => {
    roles = new RoleManagementPage(page);
    await roles.goto();
  });

  test('loads the Role Management console', async () => {
    await roles.assertLoaded();
  });

  test('shows role KPI tiles (Total / Active / Draft)', async ({ page }) => {
    await expect(page.getByText(/TOTAL ROLES/i).first()).toBeVisible();
    await expect(page.getByText(/ACTIVE ROLES/i).first()).toBeVisible();
    await expect(page.getByText(/DRAFT ROLES/i).first()).toBeVisible();
  });

  test('renders the roles table with status and remote-control columns', async ({ page }) => {
    await expect(roles.rolesTable).toBeVisible();
    await expect(page.getByText(/REMOTE CONTROL/i).first()).toBeVisible();
  });

  test('opens the Create New Role wizard (positive)', async ({ page }) => {
    await roles.openCreateRoleWizard();
    await expect(page).toHaveURL(/\/settings\/roles\/create/);
    // Return without creating a role — shared TEST env must not be mutated.
    await page.goBack();
    await expect(page).toHaveURL(/\/settings\/roles\/?$/);
  });

  test('remains authenticated after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await roles.assertLoaded();
  });
});
