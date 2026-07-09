import { test, expect } from '@playwright/test';
import { DarkModeToggle } from '../pages/dark-mode.page';
import { ROUTES } from '../data/routes';

/**
 * Dark Mode toggle — deep functional pass (Pulse v1.1.2).
 *
 * The sidebar moon/sun button flips the whole app between the Light and Dark
 * palettes, persisting the choice in `localStorage.theme` and on
 * `<html class="light|dark">`. Every test restores Light mode at the end so the
 * (isolated) context is left in the default state.
 */

test.describe('Dark Mode · Toggle', () => {
  let dm: DarkModeToggle;

  test.beforeEach(async ({ page }) => {
    dm = new DarkModeToggle(page);
    await page.goto(ROUTES.dashboard.path);
    await expect(page.getByRole('heading', { name: /Good (morning|afternoon|evening)/i })).toBeVisible({ timeout: 30_000 });
  });

  test.afterEach(async () => {
    // leave the app in Light mode
    await dm.setMode('light').catch(() => {});
  });

  test('defaults to Light mode', async () => {
    expect(await dm.themeClass()).toContain('light');
    expect(await dm.isDark()).toBe(false);
  });

  test('toggling switches to Dark mode (root class, storage, background)', async () => {
    const lightBg = await dm.bodyBackground();
    await dm.toggle();
    expect(await dm.isDark()).toBe(true);
    expect(await dm.themeClass()).toContain('dark');
    expect(await dm.storedTheme()).toBe('dark');
    expect(await dm.bodyBackground()).not.toBe(lightBg); // palette actually changed
  });

  test('toggling again returns to Light mode', async () => {
    await dm.toggle();
    expect(await dm.isDark()).toBe(true);
    await dm.toggle();
    expect(await dm.isDark()).toBe(false);
    expect(await dm.themeClass()).toContain('light');
    expect(await dm.storedTheme()).toBe('light');
  });

  test('the chosen mode persists across a reload (edge)', async ({ page }) => {
    await dm.setMode('dark');
    await page.reload();
    await expect.poll(async () => dm.themeClass(), { timeout: 30_000 }).toContain('dark');
    expect(await dm.storedTheme()).toBe('dark');
  });

  test('the chosen mode persists across navigation to another module', async ({ page }) => {
    await dm.setMode('dark');
    await page.goto(ROUTES.assetManagement.path);
    await expect.poll(async () => dm.themeClass(), { timeout: 30_000 }).toContain('dark');
    expect(await dm.isDark()).toBe(true);
  });
});
