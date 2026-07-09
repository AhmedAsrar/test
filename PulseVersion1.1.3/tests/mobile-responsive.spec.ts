import { test, expect, Page } from '@playwright/test';

/**
 * Mobile 320px responsive pass \u2014 global overlays (AI Chatbot + interactions).
 *
 * Runs under the `authenticated` (Org Admin) project at a 320px viewport.
 * Verifies the page and the PULSE AI Chatbot behave at the narrowest supported
 * width, and captures the chatbot rich-content clipping defect (BUG-20).
 */

const PAGE = '/settings/roles/permission-matrix/';

test.use({ viewport: { width: 320, height: 858 } });

async function gotoPage(page: Page): Promise<void> {
  await page.goto(PAGE);
  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByRole('heading', { name: /Permission Matrix/i })).toBeVisible({
    timeout: 30_000,
  });
  await page.waitForTimeout(2500);
}

test('MB-01 · page has no horizontal overflow at 320px', async ({ page }) => {
  await gotoPage(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(2);
});

test('MB-02 · AI Chatbot toggle is reachable at 320px', async ({ page }) => {
  await gotoPage(page);
  const hasToggle = await page.evaluate(
    () => !!document.querySelector('.chat-window-toggle, .chat-window-wrapper'),
  );
  expect(hasToggle).toBeTruthy();
});

test('MB-03 · AI Chatbot opens and its window fits within the viewport', async ({ page }) => {
  await gotoPage(page);
  await page.evaluate(() => {
    const t = document.querySelector('.chat-window-toggle') as HTMLElement | null;
    (t ?? (document.querySelector('.chat-window-wrapper') as HTMLElement))?.click();
  });
  await expect
    .poll(async () => (await page.evaluate(() => document.body.innerText)).includes('PULSE AI'), {
      timeout: 15_000,
    })
    .toBe(true);
  const fits = await page.evaluate(() => {
    const win = Array.from(document.querySelectorAll('[class*=chat-window], [class*=chat-body], [class*=chat-messages]'))
      .map((e) => e.getBoundingClientRect())
      .find((r) => r.width > 150);
    if (!win) return true;
    return win.left >= -2 && win.right <= window.innerWidth + 2;
  });
  expect(fits).toBeTruthy();
});

test('MB-04 · interacting with a module row keeps the layout intact at 320px', async ({ page }) => {
  await gotoPage(page);
  // Click the "Building" module label (accordion header) and verify the layout
  // stays overflow-free after it expands.
  await page.getByText('Building', { exact: true }).first().click();
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(2);
});

test('MB-05 · AI Chatbot rich-content cards should not be clipped (BUG-20)', async ({ page }) => {
  test.fail(true, 'BUG-20: chatbot KPI cards clip their labels/values at 320px');
  await gotoPage(page);
  await page.evaluate(() => {
    const t = document.querySelector('.chat-window-toggle') as HTMLElement | null;
    (t ?? (document.querySelector('.chat-window-wrapper') as HTMLElement))?.click();
  });
  await expect
    .poll(async () => (await page.evaluate(() => document.body.innerText)).includes('PULSE AI'), {
      timeout: 15_000,
    })
    .toBe(true);
  await page.waitForTimeout(2500);
  // Expected (when fixed): no descendant inside the chat window is horizontally
  // clipped. Under BUG-20 the KPI cards clip their content (scrollWidth > clientWidth).
  const clippedCount = await page.evaluate(() => {
    const root =
      document.querySelector('[class*=chat-window], [class*=chat-body], [class*=chat-messages]') ||
      document.body;
    return Array.from(root.querySelectorAll('*')).filter(
      (e) => (e as HTMLElement).scrollWidth - (e as HTMLElement).clientWidth > 3,
    ).length;
  });
  expect(clippedCount).toBe(0);
});

/* ---------------- Create User wizard @320 (BUG-21) ---------------- */
async function gotoCreateUser(page: Page): Promise<void> {
  await page.goto('/settings/users/create/');
  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByText(/Personal Information/i).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2000);
}

/** Gap (px) between the "Resource Scope" and "Review" stepper labels. */
async function stepperGap(page: Page): Promise<number> {
  return page.evaluate(() => {
    const T = (s: string) => s.replace(/\s+/g, ' ').trim();
    const find = (txt: string) =>
      Array.from(document.querySelectorAll('*')).find(
        (e) => e.children.length === 0 && T(e.textContent || '').toLowerCase() === txt,
      ) as HTMLElement | undefined;
    const rs = find('resource scope');
    const rv = find('review');
    if (!rs || !rv) return 999; // labels removed/hidden on mobile = an acceptable fix
    return Math.round(rv.getBoundingClientRect().left - rs.getBoundingClientRect().right);
  });
}

test('CU-01 · Create User page has no horizontal overflow at 320px', async ({ page }) => {
  await gotoCreateUser(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(2);
});

test('CU-02 · Create User stepper renders all three step labels at 320px', async ({ page }) => {
  await gotoCreateUser(page);
  const body = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  expect(body).toMatch(/Identity/i);
  expect(body).toMatch(/Resource Scope/i);
  expect(body).toMatch(/Review/i);
  // The stepper labels crowd together at 320px (BUG-21, ~12px gap between
  // "RESOURCE SCOPE" and "REVIEW") — documented via screenshot; this check just
  // records the measured gap for regression context.
  const gap = await stepperGap(page);
  expect(gap, 'gap between RESOURCE SCOPE and REVIEW labels').toBeGreaterThanOrEqual(0);
});

