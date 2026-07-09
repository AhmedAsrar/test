import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * User Management (`/settings/users`). "Invite User" is a navigation link that
 * opens a dedicated multi-step "Create New User" wizard page (not a dialog).
 */
export class UserManagementPage extends BasePage {
  readonly inviteButton: Locator;
  readonly usersTable: Locator;

  constructor(page: Page) {
    super(page, ROUTES.users);
    this.inviteButton = page.getByRole('link', { name: /invite user/i });
    this.usersTable = page.locator('table:visible').first();
  }

  /** Opens the "Create New User" wizard page and asserts it rendered. */
  async openInviteWizard(): Promise<void> {
    await this.inviteButton.click();
    await this.page.waitForURL(/\/settings\/users\/create/);
    await expect(this.page.getByRole('heading', { name: /create new user/i })).toBeVisible();
  }
}

/**
 * Role Management (`/settings/roles`). "Create New Role" links to the
 * `/settings/roles/create` wizard page.
 */
export class RoleManagementPage extends BasePage {
  readonly createRoleButton: Locator;
  readonly rolesTable: Locator;

  constructor(page: Page) {
    super(page, ROUTES.roles);
    this.createRoleButton = page.getByRole('link', { name: /create new role/i });
    this.rolesTable = page.locator('table:visible').first();
  }

  /** Opens the "Create Role" wizard page and asserts it rendered. */
  async openCreateRoleWizard(): Promise<void> {
    await this.createRoleButton.click();
    await this.page.waitForURL(/\/settings\/roles\/create/);
    await expect(this.page.getByRole('heading', { name: /create role/i })).toBeVisible();
  }
}
