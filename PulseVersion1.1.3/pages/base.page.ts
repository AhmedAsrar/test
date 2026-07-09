import { expect, Page } from '@playwright/test';
import { RouteInfo } from '../data/routes';

/**
 * Base page object. Provides shared navigation + assertion helpers used by every
 * concrete Pulse module page.
 */
export abstract class BasePage {
  protected constructor(
    readonly page: Page,
    protected readonly route: RouteInfo,
  ) {}

  /** Absolute-path navigation relative to the configured baseURL. */
  async goto(): Promise<void> {
    await this.page.goto(this.route.path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** The page rendered its expected title and primary heading. */
  async assertLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(this.route.title);
    await expect(this.heading()).toBeVisible();
  }

  /** Primary heading locator, matched against the route's expected heading text. */
  heading() {
    return this.page.getByRole('heading', { name: this.route.heading }).first();
  }

  /** URL settled on this route (allowing a trailing slash). */
  async assertOnRoute(): Promise<void> {
    const escaped = this.route.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(this.page).toHaveURL(new RegExp(`${escaped}/?$`));
  }

  /** True when the module shows the "Integration Pending" placeholder banner. */
  async isIntegrationPending(): Promise<boolean> {
    return this.page.getByText(/Integration Pending/i).first().isVisible().catch(() => false);
  }
}
