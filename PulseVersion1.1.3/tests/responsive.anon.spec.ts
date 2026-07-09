import { test, expect, Page } from '@playwright/test';
import { ROUTES } from '../data/routes';

/**
 * Screen-resolution / responsive pass for the Login page (Pulse v1.1.2).
 * Runs on the anonymous project (no session). Verifies the login page renders
 * without page-level horizontal overflow across resolutions and attaches a
 * screenshot per resolution.
 */

const RESOLUTIONS = [
  { name: 'FHD-1920x1080', width: 1920, height: 1080 },
  { name: 'Laptop-1440x900', width: 1440, height: 900 },
  { name: 'Laptop-1366x768', width: 1366, height: 768 },
  { name: 'Desktop-1280x720', width: 1280, height: 720 },
  { name: 'TabletL-1024x768', width: 1024, height: 768 },
  { name: 'TabletP-768x1024', width: 768, height: 1024 },
  { name: 'Mobile-390x844', width: 390, height: 844 },
] as const;

const OVERFLOW_TOLERANCE = 2;

async function pageHorizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

for (const res of RESOLUTIONS) {
  test.describe(`Responsive · Login · ${res.name}`, () => {
    test.use({ viewport: { width: res.width, height: res.height } });

    test(`Login fits the ${res.width}px viewport without horizontal overflow`, async ({ page }, testInfo) => {
      await page.goto(ROUTES.login.path);
      await expect(page.getByRole('textbox', { name: /email/i })).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(1500);

      const shot = await page.screenshot({ fullPage: true });
      await testInfo.attach(`Login-${res.name}`, { body: shot, contentType: 'image/png' });

      const overflow = await pageHorizontalOverflow(page);
      expect(
        overflow,
        `Login overflows the ${res.width}px viewport by ${overflow}px`,
      ).toBeLessThanOrEqual(OVERFLOW_TOLERANCE);
    });
  });
}
