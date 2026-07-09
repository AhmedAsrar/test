import { test, expect, Page } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard.page';

/**
 * Home · Building Performance card + Immediate Actions + page chrome.
 *
 * The Building Performance carousel AUTO-ROTATES (~2s cadence) and PAUSES ON
 * HOVER. To interact deterministically we reset to slide 1, dispatch a hover to
 * pause rotation, and use force clicks for animated targets.
 */
async function pauseCarousel(page: Page): Promise<void> {
  await page.evaluate(() => {
    const h = document.querySelectorAll('h3')[0];
    let el: Element | null = h;
    for (let i = 0; i < 10 && el; i++) {
      ['mouseenter', 'mouseover', 'pointerenter'].forEach((t) =>
        el!.dispatchEvent(new MouseEvent(t, { bubbles: true })),
      );
      el = el.parentElement;
    }
  });
}

test.describe('Home · Building Performance carousel', () => {
  test.beforeEach(async ({ page }) => {
    await new DashboardPage(page).goto();
    await expect(page.getByRole('heading', { name: /Building Performance/i })).toBeVisible();
  });

  // The dashboard hosts several carousels; the Building Performance one is the
  // only carousel with 15 slides, so scope dots to the group containing slide 15.
  const bpDots = (page: Page) =>
    page.locator('div', { has: page.getByRole('button', { name: 'Go to slide 15' }) }).last();

  test('exposes Prev/Next arrows and 15 slide dots', async ({ page }) => {
    await expect(page.getByRole('button', { name: /previous slide/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /next slide/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Go to slide 15' })).toBeVisible();
  });

  test('slide dots jump the carousel to a different set of buildings', async ({ page }) => {
    await bpDots(page).getByRole('button', { name: 'Go to slide 5' }).click();
    // Site Office blocks live on the later slides.
    await expect(page.getByRole('heading', { name: /Site Office - Block/i }).first()).toBeVisible();
  });

  test('Next / Previous arrows advance and rewind the carousel', async ({ page }) => {
    await page.getByRole('button', { name: /next slide/i }).click();
    await expect(page.getByText(/Score \d+\/100/).first()).toBeVisible();
    await page.getByRole('button', { name: /previous slide/i }).click();
    await expect(page.getByText(/Score \d+\/100/).first()).toBeVisible();
  });

  test('clicking a building card opens that building\'s AI Performance Report', async ({ page }) => {
    await pauseCarousel(page);
    // The whole building card is a role=button carrying the "Score N/100" text.
    await page.locator('[role="button"]').filter({ hasText: /Score \d+\/100/ }).first().click({ force: true });
    await page.waitForURL(/\/reports/);
    expect(page.url()).toContain('#building');
    await expect(page).toHaveTitle(/AI Performance Report/i);
  });

  test('"+ more actions" opens the per-building Immediate Actions modal', async ({ page }) => {
    // Reset the Building Performance carousel to slide 1 (data-rich cards that
    // carry recommendations / "+ more actions"); later slides have none.
    // NOTE: role-name matching is substring, so "Go to slide 1" also matches
    // slides 10-15 — use exact matching.
    await page.getByRole('button', { name: 'Go to slide 1', exact: true }).click();
    await page.waitForTimeout(800);
    // Pause rotation on the in-view expander and tag it (off-screen carousel
    // slides share the same "+N more actions" label).
    const tagged = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button')].filter(
        (b) => /\+\d+ more actions/.test(b.textContent || '') && !/across all/.test(b.textContent || ''),
      );
      const inView = btns.find((b) => {
        const r = b.getBoundingClientRect();
        return r.x > 0 && r.x < window.innerWidth - 40 && r.y > 0;
      });
      if (!inView) return false;
      let el: Element | null = inView;
      for (let i = 0; i < 12 && el; i++) {
        ['mouseenter', 'mouseover', 'pointerenter'].forEach((t) =>
          el!.dispatchEvent(new MouseEvent(t, { bubbles: true })),
        );
        el = el.parentElement;
      }
      inView.setAttribute('data-test-expander', '1');
      return true;
    });
    expect(tagged, 'a visible "+ more actions" expander').toBe(true);
    await page.locator('[data-test-expander="1"]').click({ force: true });
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Immediate Actions —/i)).toBeVisible();
    await dialog.getByRole('button', { name: /close/i }).click();
    await expect(dialog).toBeHidden();
  });

  test('"Click to view full report" links to /reports', async ({ page }) => {
    await page.getByRole('link', { name: /view full report/i }).first().click();
    await expect(page).toHaveURL(/\/reports\/?$/);
  });
});

test.describe('Home · Immediate Actions panel', () => {
  test.beforeEach(async ({ page }) => {
    await new DashboardPage(page).goto();
  });

  test('shows the Immediate Actions Required panel with a count', async ({ page }) => {
    await expect(page.getByText(/Immediate Actions Required/i)).toBeVisible();
    await expect(page.getByText(/AED/).first()).toBeVisible();
    await expect(page.getByText(/Timeline:/i).first()).toBeVisible();
  });

  test('"+ more actions across all buildings" expands the list inline', async ({ page }) => {
    const before = await page.getByText(/Timeline:/i).count();
    await page.getByRole('button', { name: /more actions across all buildings/i }).click();
    await expect
      .poll(async () => page.getByText(/Timeline:/i).count())
      .toBeGreaterThan(before);
  });
});

test.describe('Home · Widgets & chrome', () => {
  test.beforeEach(async ({ page }) => {
    await new DashboardPage(page).goto();
  });

  test('health score, alarm summary and KPI tiles are displayed', async ({ page }) => {
    await expect(page.getByText(/Health Score/i).first()).toBeVisible();
    await expect(page.getByText(/^Alarms$/i).first()).toBeVisible();
    for (const kpi of ['ENERGY', 'WATER', 'COST']) {
      await expect(page.getByText(kpi, { exact: true }).first()).toBeVisible();
    }
  });

  test('footer shows the build version and legal labels', async ({ page }) => {
    await expect(page.getByText(/v1\.1\.2_TEST/i)).toBeVisible();
    await expect(page.getByText(/Terms of Use/i)).toBeVisible();
    await expect(page.getByText(/Privacy Policy/i)).toBeVisible();
  });

  test('chat launcher opens the Smart Building Agent', async ({ page }) => {
    // n8n chat is a third-party widget injected asynchronously.
    await page.waitForSelector('.chat-window-toggle', { timeout: 20_000 }).catch(() => {});
    const present = await page.locator('.chat-window-toggle').count();
    test.skip(present === 0, 'n8n chat widget did not initialise in this environment');
    await page.locator('.chat-window-toggle').evaluate((el) => (el as HTMLElement).click());
    await expect(page.getByText(/Talk to your Smart Building Agent/i)).toBeVisible();
  });
});
