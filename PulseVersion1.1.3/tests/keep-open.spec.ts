import { test, expect } from '@playwright/test';
import { KeepOpenControl } from '../pages/keep-open.page';
import { ROUTES } from '../data/routes';

/**
 * "Keep open" sidebar pin — deep functional pass (Pulse v1.1.2).
 *
 * The rail auto-expands on hover and collapses on leave; "Keep open" pins it open
 * (button then reads "Collapse", which un-pins). The pin is in-memory only.
 * Each test un-pins at the end so the (isolated) context is left in the default,
 * unpinned state.
 */

test.describe('Keep open · Sidebar pin', () => {
  let rail: KeepOpenControl;

  test.beforeEach(async ({ page }) => {
    rail = new KeepOpenControl(page);
    await page.goto(ROUTES.dashboard.path);
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/i })).toBeVisible({ timeout: 30_000 });
  });

  test('the rail is collapsed by default', async () => {
    await rail.moveAway();
    expect(await rail.railWidth()).toBeLessThan(120);
    expect(await rail.isExpanded()).toBe(false);
  });

  test('hovering expands the rail and leaving collapses it (positive)', async () => {
    await rail.hoverRail();
    expect(await rail.isExpanded()).toBe(true);
    await rail.moveAway();
    await expect.poll(async () => rail.railWidth(), { timeout: 5_000 }).toBeLessThan(120);
  });

  test('"Keep open" pins the rail so it stays expanded with the pointer away (positive)', async () => {
    await rail.pin();
    await rail.moveAway();
    // pinned → still expanded even though the pointer is over the main content
    expect(await rail.isExpanded()).toBe(true);
    // clean up
    await rail.unpin();
  });

  test('the pin button label toggles Keep open ↔ Collapse', async () => {
    await rail.hoverRail();
    await expect(rail.keepOpenButton()).toBeVisible();
    await rail.keepOpenButton().click();
    await expect(rail.collapseButton()).toBeVisible();
    await rail.collapseButton().click();
    // clicking Collapse un-pins and collapses the rail; re-hover to see the label again
    await rail.hoverRail();
    await expect(rail.keepOpenButton()).toBeVisible();
  });

  test('"Collapse" un-pins the rail so it auto-collapses again (positive)', async () => {
    await rail.pin();
    await rail.unpin();
    await rail.moveAway();
    await expect.poll(async () => rail.railWidth(), { timeout: 5_000 }).toBeLessThan(120);
  });

  test('the pin does not persist across a reload (edge)', async ({ page }) => {
    await rail.pin();
    await page.reload();
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/i })).toBeVisible({ timeout: 30_000 });
    await rail.moveAway();
    // in-memory only → rail is collapsed again after reload
    await expect.poll(async () => rail.railWidth(), { timeout: 10_000 }).toBeLessThan(120);
  });
});
