import { test, expect } from '@playwright/test';
import { UserManagementPage } from '../pages/settings.page';

/**
 * Settings · User Management (`/settings/users`) — Pulse v1.1.2.
 *
 * Safety: these tests OPEN the invite flow and validate the form, but never
 * submit a new user against the shared TEST environment. Dialogs are always
 * dismissed.
 */
test.describe('Settings · User Management', () => {
  let users: UserManagementPage;

  test.beforeEach(async ({ page }) => {
    users = new UserManagementPage(page);
    await users.goto();
  });

  test('loads the User Management console', async () => {
    await users.assertLoaded();
  });

  test('shows the user KPI tiles', async ({ page }) => {
    await expect(page.getByText(/TOTAL USERS/i).first()).toBeVisible();
    await expect(page.getByText(/ACTIVE USERS/i).first()).toBeVisible();
    await expect(page.getByText(/PENDING INVITES/i).first()).toBeVisible();
  });

  test('renders the members table with role and status columns', async ({ page }) => {
    await expect(users.usersTable).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'ROLE', exact: true }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'STATUS', exact: true }).first()).toBeVisible();
  });

  test('exposes status filter tabs', async ({ page }) => {
    await expect(page.getByText('Active', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Deactivated', { exact: true }).first()).toBeVisible();
  });

  test('opens the Invite User wizard (positive)', async ({ page }) => {
    await users.openInviteWizard();
    await expect(page).toHaveURL(/\/settings\/users\/create/);
    // Return without creating a user — shared TEST env must not be mutated.
    await page.goBack();
    await expect(page).toHaveURL(/\/settings\/users\/?$/);
  });

  test('remains authenticated after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await users.assertLoaded();
  });
});
