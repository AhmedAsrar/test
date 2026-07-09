import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * Settings · Permission Matrix, Workflow, Theme and Profile — Pulse v1.1.2.
 * Note: the Settings area is not yet responsive in this build (per release notes),
 * so these run at the default desktop viewport only.
 */
test.describe('Settings · Permission Matrix', () => {
  test('renders the roles × modules permission grid', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.permissionMatrix);
    await module.goto();
    await module.assertLoaded();
    await expect(page.getByText(/roles ·? ?\d+ modules|MODULE/i).first()).toBeVisible();
    await expect(page.getByText(/ORGANIZATION ADMIN/i).first()).toBeVisible();
  });
});

test.describe('Settings · Workflow Management', () => {
  test('renders the hierarchical role tree with quick actions', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.workflow);
    await module.goto();
    await module.assertLoaded();
    await expect(page.getByText(/Organization/i).first()).toBeVisible();
    await expect(page.getByText(/Drag roles to reparent|Quick Actions/i).first()).toBeVisible();
  });
});

test.describe('Settings · Theme Settings', () => {
  test('renders the theme colour customisation panel', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.themeSettings);
    await module.goto();
    await module.assertLoaded();
    await expect(page.getByText(/light and dark modes/i).first()).toBeVisible();
  });
});

test.describe('Settings · Profile', () => {
  test('shows the signed-in account details', async ({ page }) => {
    const module = new ModulePage(page, ROUTES.profile);
    await module.goto();
    await expect(page).toHaveTitle(ROUTES.profile.title);
    await expect(page.getByText(/orgadmintest@alt-pulse\.com/i).first()).toBeVisible();
    await expect(page.getByText(/ACCOUNT DETAILS/i).first()).toBeVisible();
    await expect(page.getByText(/Organization Admin/i).first()).toBeVisible();
  });
});
