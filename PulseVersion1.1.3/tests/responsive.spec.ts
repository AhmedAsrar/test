import { test, expect, Page } from '@playwright/test';
import { ROUTES } from '../data/routes';

/**
 * Screen-resolution / responsive pass (Pulse v1.1.2).
 *
 * Loads each documented page across a matrix of real-world screen resolutions
 * and verifies it renders without **page-level horizontal overflow**
 * (`scrollWidth - clientWidth ≤ tolerance`). Inner scroll containers (tables,
 * tab strips, maps) are allowed — only the document overflowing the viewport is
 * a failure. A full-page screenshot is attached per page × resolution for visual
 * review in the HTML report.
 *
 * Login is covered separately in `responsive.anon.spec.ts` (needs no session).
 */

/** Real-world resolutions: Full-HD → laptop → tablet → mobile. */
const RESOLUTIONS = [
  { name: 'FHD-1920x1080', width: 1920, height: 1080 },
  { name: 'Laptop-1440x900', width: 1440, height: 900 },
  { name: 'Laptop-1366x768', width: 1366, height: 768 },
  { name: 'Desktop-1280x720', width: 1280, height: 720 },
  { name: 'TabletL-1024x768', width: 1024, height: 768 },
  { name: 'TabletP-768x1024', width: 768, height: 1024 },
  { name: 'Mobile-390x844', width: 390, height: 844 },
] as const;

/** Documented, deep-tested pages (routes). */
const PAGES = [
  { name: 'Dashboard', path: ROUTES.dashboard.path },
  { name: 'Asset Management', path: ROUTES.assetManagement.path },
  { name: 'Overview Map', path: ROUTES.overviewMap.path },
  { name: 'Org Overview', path: ROUTES.orgOverview.path },
  { name: 'Building Overview', path: ROUTES.buildingOverview.path },
  { name: 'AI Reports', path: ROUTES.reports.path },
  { name: 'Alarm Center', path: ROUTES.alarms.path },
  { name: 'Talk to Building', path: ROUTES.aiChat.path },
  { name: 'Profile', path: ROUTES.profile.path },
  { name: 'Theme Settings', path: ROUTES.themeSettings.path },
] as const;

/** Max tolerated page-level horizontal overflow (sub-pixel rounding). */
const OVERFLOW_TOLERANCE = 2;

async function pageHorizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const de = document.documentElement;
    return de.scrollWidth - de.clientWidth;
  });
}

for (const res of RESOLUTIONS) {
  test.describe(`Responsive · ${res.name} (${res.width}×${res.height})`, () => {
    test.use({ viewport: { width: res.width, height: res.height } });

    for (const p of PAGES) {
      test(`${p.name} fits the viewport without horizontal overflow`, async ({ page }, testInfo) => {
        await page.goto(p.path);
        await page.waitForLoadState('domcontentloaded');
        // Let the page hydrate (data + layout settle).
        await expect(page.locator('main, h1, h2').first()).toBeVisible({ timeout: 30_000 });
        await page.waitForTimeout(2500);

        // Visual evidence attached to the report.
        const shot = await page.screenshot({ fullPage: true });
        await testInfo.attach(`${p.name}-${res.name}`, { body: shot, contentType: 'image/png' });

        const overflow = await pageHorizontalOverflow(page);
        expect(
          overflow,
          `${p.name} overflows the ${res.width}px viewport by ${overflow}px (horizontal scrollbar on <html>)`,
        ).toBeLessThanOrEqual(OVERFLOW_TOLERANCE);
      });
    }
  });
}
