import { test, expect } from '@playwright/test';
import {
  SuperAdminOverviewPage,
  CreateRolePage,
  WorkflowPage,
  CreateUserPage,
  SIOrgDashboardPage,
} from '../pages/superadmin/iam.page';

/**
 * RBAC / IAM onboarding — Super Admin acceptance-criteria pass (Pulse 1.1.3_TEST).
 *
 * Runs on the `superadmin` project (Super Admin session). Verifies the empty-state
 * onboarding flow against the UAT Acceptance Criteria (AC-01 … AC-09).
 *
 * NON-DESTRUCTIVE: this suite validates structure, empty states, form validation,
 * tier gating and live counters, but never performs the final Create Role / Send
 * Invite / Onboard Organization save — those mutating end-to-end steps are covered
 * by the manual test-case doc (docs/RBAC_IAM_UAT_Test_Cases.md).
 */

test.describe('AC-01 · Super Admin dashboard empty state', () => {
  let overview: SuperAdminOverviewPage;

  test.beforeEach(async ({ page }) => {
    overview = new SuperAdminOverviewPage(page);
    await overview.goto();
  });

  test('platform-health cards all read zero with correct sub-text', async ({ page }) => {
    await expect(page.getByText(/Organizations/i).first()).toBeVisible();
    await expect(page.getByText(/None onboarded/i)).toBeVisible();
    await expect(page.getByText(/0 admin · 0 users/i)).toBeVisible();
    await expect(page.getByText(/0 active · 0 inactive/i)).toBeVisible();
    await expect(page.getByText(/All orgs assigned/i)).toBeVisible();
  });

  test('empty-state panels render their messages', async ({ page }) => {
    await expect(page.getByText(/No organizations onboarded yet/i)).toBeVisible();
    await expect(page.getByText(/No organizations configured/i)).toBeVisible();
    // Recent Activity panel is present. NOTE: it may already list login/session
    // events even in the onboarding "empty" state, so we don't hard-assert the
    // "No recent activity" copy (see manual doc AC-01 observation).
    await expect(page.getByText(/Recent Activity/i).first()).toBeVisible();
  });

  test('pending action prompts creating a System Integrator (high priority)', async ({ page }) => {
    await expect(page.getByText(/No system integrators onboarded/i)).toBeVisible();
    await expect(page.getByText(/Create an SI admin to start onboarding/i)).toBeVisible();
  });

  test('header actions and Add Organization remain available in zero-state', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Export Report/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Invite User/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Add Organization/i }).first()).toBeVisible();
  });

  test('renders without NaN / undefined widgets', async ({ page }) => {
    const body = await page.evaluate(() => document.body.innerText);
    expect(body).not.toMatch(/NaN|undefined|\[object Object\]/);
  });
});

test.describe('AC-02 · Create Platform-level role (Step 1)', () => {
  let role: CreateRolePage;

  test.beforeEach(async ({ page }) => {
    role = new CreateRolePage(page);
    await role.goto();
  });

  test('Step 1 exposes Role Name, Description and the Role Tier dropdown', async ({ page }) => {
    await expect(page.getByText(/Role Name/i).first()).toBeVisible();
    await expect(role.roleName).toBeVisible();
    await expect(role.description).toBeVisible();
    await expect(role.tier).toBeVisible();
  });

  test('Role Tier offers exactly Platform / System Integrator / Tenant', async () => {
    const opts = await role.tierOptions();
    expect(opts).toEqual(['Select a tier...', 'Platform', 'System Integrator', 'Tenant']);
  });

  test('submitting with empty fields is blocked with validation', async ({ page }) => {
    await role.nextButton().click();
    await expect(page.getByText(/select a tier|required/i).first()).toBeVisible();
    await expect(page.getByText(/Role Name/i).first()).toBeVisible(); // still on Step 1
  });

  test('a role name over 50 characters is rejected', async ({ page }) => {
    await role.roleName.fill('X'.repeat(60));
    await role.tier.selectOption('platform');
    await role.nextButton().click();
    await expect(page.getByText(/exceed|max.*50|50 char/i).first()).toBeVisible();
  });

  test('a valid Platform role advances to Step 2 (Permissions)', async ({ page }) => {
    await role.fillStep1AndContinue('QA Platform Tester', 'platform');
    await expect(page.getByRole('heading', { name: /Set Permissions/i })).toBeVisible();
  });
});

test.describe('AC-03 · Role permissions (Step 2)', () => {
  let role: CreateRolePage;

  test.beforeEach(async ({ page }) => {
    role = new CreateRolePage(page);
    await role.goto();
    await role.fillStep1AndContinue('QA Platform Tester', 'platform');
  });

  test('permissions are grouped into collapsible categories with fraction counters', async ({ page }) => {
    await expect(page.getByText(/AI Operations/i).first()).toBeVisible();
    await expect(page.getByText(/\d+ modules/i).first()).toBeVisible();
    expect(await role.categoryFraction('AI Operations')).toMatch(/^\d+\/\d+$/);
  });

  test('a module search field is present', async () => {
    await expect(role.searchModules()).toBeVisible();
  });

  test('toggling a permission updates the category fraction counter in real time', async ({ page }) => {
    await role.expandCategory('AI Operations');
    const before = await role.categoryFraction('AI Operations');
    await role.clickFirstPermissionToggle();
    await expect.poll(async () => role.categoryFraction('AI Operations'), { timeout: 8_000 }).not.toBe(before);
  });

  test('Select All grants every action in the category (fraction reaches its max)', async ({ page }) => {
    await role.expandCategory('AI Operations');
    await role.selectAllButtons().first().click();
    await expect
      .poll(async () => role.categoryFraction('AI Operations'), { timeout: 8_000 })
      .toMatch(/^(\d+)\/\1$/); // e.g. 24/24
  });
});

test.describe('AC-04 · Workflow hierarchy (empty state)', () => {
  let workflow: WorkflowPage;

  test.beforeEach(async ({ page }) => {
    workflow = new WorkflowPage(page);
    await workflow.goto();
  });

  test('loads with the org filter and Tier 1 Super Admin platform root', async ({ page }) => {
    await expect(page.getByText(/All Organizations/i).first()).toBeVisible();
    await expect(page.getByText(/Tier 1.*Pulse Platform Team/i)).toBeVisible();
    await expect(page.getByText(/Super Admin/i).first()).toBeVisible();
    await expect(page.getByText(/Platform Root/i).first()).toBeVisible();
  });

  test('shows the role-type legend', async ({ page }) => {
    for (const label of [/Platform root/i, /Pulse team/i, /System Integrator/i, /Org Admin/i, /Default org role/i, /Custom role/i]) {
      await expect(page.getByText(label).first()).toBeVisible();
    }
  });

  test('exposes canvas zoom / fit / reset controls', async ({ page }) => {
    await expect(page.getByText(/\d+%/).first()).toBeVisible();
    await expect(page.getByText(/Drag roles to reparent/i)).toBeVisible();
  });
});

test.describe('AC-05 · Invite user (Identity step)', () => {
  let user: CreateUserPage;

  test.beforeEach(async ({ page }) => {
    user = new CreateUserPage(page);
    await user.goto();
  });

  test('Identity step exposes all onboarding fields', async ({ page }) => {
    await expect(user.fullName).toBeVisible();
    await expect(user.employeeId).toBeVisible();
    await expect(user.email).toBeVisible();
    await expect(user.designation).toBeVisible();
    await expect(user.department).toBeVisible();
    await expect(page.getByText(/Assign Role/i).first()).toBeVisible();
    await expect(page.getByText(/Phone Number/i).first()).toBeVisible();
  });

  test('exposes a Save as Draft action and the 3-step wizard', async ({ page }) => {
    await expect(user.saveDraftButton()).toBeVisible();
    await expect(page.getByText(/Identity/i).first()).toBeVisible();
    await expect(page.getByText(/Resource Scope/i).first()).toBeVisible();
    await expect(page.getByText(/Review/i).first()).toBeVisible();
  });

  test('the email field enforces email format', async () => {
    await user.email.fill('not-an-email');
    const validity = await user.email.evaluate((el: HTMLInputElement) => el.validity.typeMismatch);
    expect(validity).toBe(true);
  });
});

test.describe('AC-08 / AC-09 · SI org onboarding + ThingsBoard config', () => {
  test('SI Organization Dashboard shows the empty state and Add Organization', async ({ page }) => {
    const si = new SIOrgDashboardPage(page);
    await si.goto();
    await expect(page.getByText(/No Organizations Yet/i)).toBeVisible();
    await expect(page.getByText(/Connect to ThingsBoard to sync your building hierarchy/i)).toBeVisible();
    await expect(si.addOrganizationButton()).toBeVisible();
  });

  test('Configure ThingsBoard step shows the 3-stage wizard, immutability note and disabled Save', async ({ page }) => {
    const si = new SIOrgDashboardPage(page);
    await si.goto();
    await si.openThingsBoardConfig();

    await expect(page.getByText(/Configure ThingsBoard/i).first()).toBeVisible();
    await expect(page.getByText(/Sync Hierarchy/i).first()).toBeVisible();
    await expect(page.getByText(/Edit Display Names/i).first()).toBeVisible();
    await expect(page.getByText(/immutable.*only change display names/i)).toBeVisible();
    await expect(page.locator('input[placeholder*="64f1a2b3" i]')).toBeVisible(); // Organization ID
    await expect(page.locator('input[type="url"]')).toBeVisible(); // ThingsBoard URL
    // Save & Validate is gated until all required fields are provided.
    await expect(page.getByRole('button', { name: /Save & Validate/i })).toBeDisabled();
  });
});
