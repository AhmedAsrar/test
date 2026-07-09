import { test, expect } from '@playwright/test';
import { FontSizeControl } from '../pages/font-size.page';
import { ROUTES } from '../data/routes';

/**
 * Font-size control ("A —●— A") — deep functional pass (Pulse v1.1.2).
 *
 * The sidebar range slider scales the whole app's typography by setting the root
 * font-size to `16px × scale/100`, persisting `state.fontScale` in the theme
 * store. Contexts are isolated (default scale 100), and each test resets the
 * scale afterwards.
 */

test.describe('Font size · Slider', () => {
  let font: FontSizeControl;

  test.beforeEach(async ({ page }) => {
    font = new FontSizeControl(page);
    await page.goto(ROUTES.dashboard.path);
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/i })).toBeVisible({ timeout: 30_000 });
    await font.open();
  });

  test.afterEach(async () => {
    await font.reset().catch(() => {});
  });

  test('exposes the slider with the expected bounds and default', async () => {
    const slider = font.slider();
    await expect(slider).toHaveAttribute('min', '80');
    await expect(slider).toHaveAttribute('max', '150');
    await expect(slider).toHaveAttribute('step', '10');
    expect(await font.scale()).toBe(100);
    expect(await font.rootFontPx()).toBeCloseTo(16, 1);
  });

  test('LARGER — moving to max enlarges the app typography (positive)', async () => {
    await font.setScale(150);
    expect(await font.scale()).toBe(150);
    expect(await font.rootFontPx()).toBeCloseTo(24, 1); // 16 × 1.5
  });

  test('SMALLER — moving to min shrinks the app typography (positive)', async () => {
    await font.setScale(80);
    expect(await font.scale()).toBe(80);
    expect(await font.rootFontPx()).toBeCloseTo(12.8, 1); // 16 × 0.8
  });

  test('a mid value scales proportionally', async () => {
    await font.setScale(130);
    expect(await font.scale()).toBe(130);
    expect(await font.rootFontPx()).toBeCloseTo(20.8, 1); // 16 × 1.3
  });

  test('snaps to the step of 10 (edge)', async () => {
    await font.setScale(123);
    // native range clamps a non-step value to the nearest valid step
    expect([120, 130]).toContain(await font.scale());
  });

  test('clamps out-of-range values to the bounds (negative)', async () => {
    await font.setScale(999);
    expect(await font.scale()).toBe(150); // clamped to max
    await font.setScale(1);
    expect(await font.scale()).toBe(80); // clamped to min
  });

  test('the chosen scale persists across a reload (edge)', async ({ page }) => {
    await font.setScale(120);
    await page.reload();
    await expect.poll(async () => font.scale(), { timeout: 30_000 }).toBe(120);
    expect(await font.rootFontPx()).toBeCloseTo(19.2, 1); // 16 × 1.2
  });

  test('resetting to 100 returns the app to the default size', async () => {
    await font.setScale(150);
    await font.setScale(100);
    expect(await font.scale()).toBe(100);
    expect(await font.rootFontPx()).toBeCloseTo(16, 1);
  });
});
