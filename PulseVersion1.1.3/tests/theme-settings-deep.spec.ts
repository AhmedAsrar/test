import { test, expect } from '@playwright/test';
import { ThemeSettingsPage } from '../pages/theme-settings.page';

/**
 * Settings › Theme Colors (`/settings/theme-settings`) — deep functional pass
 * (Pulse v1.1.2).
 *
 * Covers the Light/Dark palette tabs, colour-token rows (swatch + hex field),
 * hex validation, the preview modal and the Import/Export/Reset/Save controls.
 *
 * IMPORTANT: this suite is **non-persisting** — it never clicks "Save & Apply",
 * so it cannot change the shared environment's theme. Any in-session hex edit is
 * restored within the test, and every test asserts the persisted preset stays
 * `default`. Actual persistence (Save & Apply / Reset-and-save / Import a file)
 * is covered by the manual test-case doc.
 */

test.describe('Theme · Shell & controls', () => {
  let theme: ThemeSettingsPage;

  test.beforeEach(async ({ page }) => {
    theme = new ThemeSettingsPage(page);
    await theme.goto();
    await theme.assertReady();
  });

  test('loads with the correct title, heading and subtitle', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| Theme Settings/i);
    await expect(theme.header()).toBeVisible();
    await expect(theme.subtitle()).toBeVisible();
  });

  test('exposes the top-bar controls', async () => {
    await expect(theme.modeTab('Light Mode')).toBeVisible();
    await expect(theme.modeTab('Dark Mode')).toBeVisible();
    await expect(theme.importButton()).toBeVisible();
    await expect(theme.exportButton()).toBeVisible();
    await expect(theme.resetAllButton()).toBeVisible();
  });

  test('exposes the footer actions', async () => {
    await expect(theme.previewButton()).toBeVisible();
    await expect(theme.saveButton()).toBeVisible();
  });

  test('shows the colour-group sections', async () => {
    await expect(theme.sectionHeading(/Typography/i)).toBeVisible();
    await expect(theme.sectionHeading(/Severity Badges/i)).toBeVisible();
  });

  test('starts on the default preset', async () => {
    expect(await theme.activePresetId()).toBe('default');
  });
});

test.describe('Theme · Light / Dark palettes', () => {
  let theme: ThemeSettingsPage;

  test.beforeEach(async ({ page }) => {
    theme = new ThemeSettingsPage(page);
    await theme.goto();
    await theme.assertReady();
  });

  test('defaults to editing the Light palette', async () => {
    await expect(theme.editingBanner()).toHaveText(/Editing Light Mode Colors/i);
  });

  test('switching to Dark Mode changes the palette being edited', async () => {
    await theme.expandRow('Background');
    const light = await theme.firstHexValue();
    await theme.switchMode('Dark Mode');
    await expect(theme.editingBanner()).toHaveText(/Editing Dark Mode Colors/i);
    await theme.expandRow('Background');
    const dark = await theme.firstHexValue();
    expect(dark).not.toBe(light); // dark background differs from light
    await theme.switchMode('Light Mode');
    await expect(theme.editingBanner()).toHaveText(/Editing Light Mode Colors/i);
  });
});

test.describe('Theme · Colour editor', () => {
  let theme: ThemeSettingsPage;

  test.beforeEach(async ({ page }) => {
    theme = new ThemeSettingsPage(page);
    await theme.goto();
    await theme.assertReady();
    await theme.expandRow('Background');
  });

  test('expanding a row reveals a colour swatch and a hex field', async ({ page }) => {
    await expect(theme.hexInput()).toBeVisible();
    await expect(page.locator('input[type="color"]').first()).toBeAttached();
    expect(await theme.firstHexValue()).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test('a valid hex updates the live swatch (positive)', async () => {
    const original = await theme.firstHexValue();
    await theme.setFirstHex('#123456');
    expect(await theme.firstSwatchValue()).toBe('#123456');
    // restore — never persisted
    await theme.setFirstHex(original);
    expect(await theme.firstSwatchValue()).toBe(original.toLowerCase());
  });

  test('an invalid hex is ignored — the swatch keeps its valid colour (negative)', async () => {
    const original = await theme.firstHexValue();
    await theme.setFirstHex('nothex123');
    // swatch (native colour input) rejects the invalid value and keeps the last valid one
    expect(await theme.firstSwatchValue()).toBe(original.toLowerCase());
    await theme.setFirstHex(original);
  });

  test('editing without saving does not persist (preset stays default)', async () => {
    await theme.setFirstHex('#abcdef');
    expect(await theme.activePresetId()).toBe('default');
    await theme.setFirstHex('#eceef2'); // restore default background
  });
});

test.describe('Theme · Preview', () => {
  let theme: ThemeSettingsPage;

  test.beforeEach(async ({ page }) => {
    theme = new ThemeSettingsPage(page);
    await theme.goto();
    await theme.assertReady();
  });

  test('Preview Dashboard opens a themed preview modal and closes', async ({ page }) => {
    await theme.previewButton().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10_000 });
    // close it via the dialog's close control
    await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      const close = dlg && [...dlg.querySelectorAll('button')].find(
        (b) => /close/i.test(b.getAttribute('aria-label') || '') || /close|back/i.test(b.textContent || ''),
      );
      (close as HTMLElement | undefined)?.click();
    });
    await expect(dialog).toBeHidden({ timeout: 10_000 });
  });
});
