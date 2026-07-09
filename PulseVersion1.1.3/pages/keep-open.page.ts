import { Locator, Page, expect } from '@playwright/test';

/**
 * "Keep open" — sidebar pin control (Pulse v1.1.2).
 *
 * By default the sidebar rail is collapsed (~80px) and expands (~288px) only
 * while hovered, collapsing again when the pointer leaves. The **Keep open**
 * button (bottom of the expanded rail) **pins** the rail open — it then stays
 * expanded regardless of the pointer. When pinned the button reads **Collapse**,
 * which un-pins it. The pin is in-memory only (not persisted across reload).
 */
export class KeepOpenControl {
  constructor(readonly page: Page) {}

  keepOpenButton(): Locator {
    return this.page.getByRole('button', { name: /^Keep open$/i });
  }

  collapseButton(): Locator {
    return this.page.getByRole('button', { name: /^Collapse$/i });
  }

  /** Width (px) of the collapsed/expanded rail (leftmost tall container). */
  async railWidth(): Promise<number> {
    return this.page.evaluate(() => {
      const rails = [...document.querySelectorAll('div,nav,aside')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.left < 5 && r.height > 500 && r.width > 40 && r.width < 320;
      });
      return rails.length ? Math.round(Math.max(...rails.map((c) => c.getBoundingClientRect().width))) : -1;
    });
  }

  async isExpanded(): Promise<boolean> {
    return (await this.railWidth()) > 200;
  }

  /** Hover the rail so it expands (hovers the font icon in the rail). */
  async hoverRail(): Promise<void> {
    await this.page.getByText('text_fields').first().hover();
    await this.page.waitForTimeout(500);
  }

  /** Move the pointer off the rail (onto the main content). */
  async moveAway(): Promise<void> {
    await this.page.getByRole('main').hover();
    await this.page.waitForTimeout(600);
  }

  /** Expand + click Keep open to pin the rail. */
  async pin(): Promise<void> {
    await this.hoverRail();
    await this.keepOpenButton().click();
    await this.page.waitForTimeout(400);
  }

  /** Expand + click Collapse to un-pin the rail. */
  async unpin(): Promise<void> {
    await this.hoverRail();
    await this.collapseButton().click();
    await this.page.waitForTimeout(400);
  }
}
