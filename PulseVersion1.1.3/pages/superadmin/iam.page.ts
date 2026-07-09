import { Locator, Page, expect } from '@playwright/test';

/**
 * Page objects for the Super Admin IAM / onboarding portal (Pulse build 1.1.3_TEST).
 * Non-destructive: helpers fill and validate the multi-step wizards but never
 * perform the final Create / Invite / Onboard save.
 */

export class SuperAdminOverviewPage {
  constructor(readonly page: Page) {}
  async goto() {
    await this.page.goto('/');
    await expect(this.page.getByText(/Platform Health/i).first()).toBeVisible({ timeout: 30_000 });
  }
  healthCard(name: RegExp): Locator {
    return this.page.getByText(name).first();
  }
}

export class CreateRolePage {
  readonly roleName: Locator;
  readonly description: Locator;
  readonly tier: Locator;
  constructor(readonly page: Page) {
    this.roleName = page.locator('input[name="roleName"]');
    this.description = page.locator('input[name="description"]');
    this.tier = page.locator('select[name="tier"]');
  }
  async goto() {
    await this.page.goto('/settings/roles/create');
    await expect(this.roleName).toBeVisible({ timeout: 30_000 });
  }
  nextButton(): Locator {
    return this.page.getByRole('button', { name: /^Next/i });
  }
  async tierOptions(): Promise<string[]> {
    return this.tier.evaluate((s: HTMLSelectElement) => [...s.options].map((o) => o.textContent!.trim()));
  }
  /** Fill valid Step 1 and advance to Step 2 (Permissions). No role is saved. */
  async fillStep1AndContinue(name = 'QA Platform Tester', tier = 'platform') {
    await this.roleName.fill(name);
    await this.tier.selectOption(tier);
    await this.nextButton().click();
    await expect(this.page.getByRole('heading', { name: /Set Permissions/i })).toBeVisible({ timeout: 15_000 });
  }
  /** Live fraction counter text for a category, e.g. "0/24". */
  async categoryFraction(category: string): Promise<string> {
    return this.page.evaluate((cat) => {
      const m = document.body.innerText.replace(/\s+/g, ' ').match(new RegExp(cat + '\\s*\\d+ modules\\s*(\\d+/\\d+)'));
      return m ? m[1] : '';
    }, category);
  }
  async expandCategory(category: string) {
    await this.page.evaluate((cat) => {
      const el = [...document.querySelectorAll('button,[role=button],div')].find(
        (e) => new RegExp('^' + cat).test((e.textContent || '').replace(/\s+/g, ' ').trim()) &&
          getComputedStyle(e).cursor === 'pointer' && (e.textContent || '').length < 60,
      );
      (el as HTMLElement | undefined)?.click();
    }, category);
    await this.page.waitForTimeout(500);
  }
  firstPermissionToggle(): Locator {
    return this.page.locator('button[aria-label*="Toggle" i]').first();
  }
  /** Click the first permission toggle via a DOM-dispatched click (icon buttons
   *  can be intercepted / off-screen for a real click). */
  async clickFirstPermissionToggle(): Promise<void> {
    await this.page.evaluate(() => {
      const btn = document.querySelector('button[aria-label*="Toggle" i]') as HTMLElement | null;
      btn?.click();
    });
    await this.page.waitForTimeout(600);
  }
  selectAllButtons(): Locator {
    return this.page.getByRole('button', { name: /select all/i });
  }
  searchModules(): Locator {
    return this.page.getByPlaceholder(/Search modules/i);
  }
}

export class WorkflowPage {
  constructor(readonly page: Page) {}
  async goto() {
    await this.page.goto('/settings/roles/workflow');
    await expect(this.page.getByRole('heading', { name: /Workflow Management/i }).first()).toBeVisible({ timeout: 30_000 });
    await this.page.waitForTimeout(2000);
  }
}

export class CreateUserPage {
  readonly fullName: Locator;
  readonly employeeId: Locator;
  readonly email: Locator;
  readonly designation: Locator;
  readonly department: Locator;
  constructor(readonly page: Page) {
    this.fullName = page.locator('input[name="fullName"]');
    this.employeeId = page.locator('input[name="employeeId"]');
    this.email = page.locator('input[name="email"]');
    this.designation = page.locator('input[name="designation"]');
    this.department = page.locator('input[name="department"]');
  }
  async goto() {
    await this.page.goto('/settings/users/create');
    await expect(this.fullName).toBeVisible({ timeout: 30_000 });
  }
  saveDraftButton(): Locator {
    return this.page.getByRole('button', { name: /save.*draft/i });
  }
}

export class SIOrgDashboardPage {
  constructor(readonly page: Page) {}
  async goto() {
    await this.page.goto('/systemintegrator/');
    await expect(this.page.getByRole('heading', { name: /Organization Dashboard/i }).first()).toBeVisible({ timeout: 30_000 });
  }
  addOrganizationButton(): Locator {
    return this.page.getByRole('button', { name: /Add Organization/i });
  }
  /** Open the Configure ThingsBoard wizard. */
  async openThingsBoardConfig() {
    await this.addOrganizationButton().click();
    await expect(this.page.getByText(/Configure ThingsBoard/i).first()).toBeVisible({ timeout: 15_000 });
  }
}
