import { test, expect, Page } from '@playwright/test';

/**
 * Settings module — responsive pass (all Org-Admin-reachable Settings pages).
 *
 * Runs under the `authenticated` (Org Admin) project. Verifies each Settings
 * page reflows across breakpoints with no page-level horizontal overflow (inner
 * scroll containers such as tables are allowed), and captures the mobile
 * profile-header responsiveness defect (BUG-19).
 *
 * NOTE: several of these pages are Super-Admin surfaces an Org Admin can only
 * reach because of BUG-18 (broken access control). They are included here to
 * validate their responsive layout; the access-control defect is tracked in
 * `permission-matrix-access.spec.ts`.
 */

const PROFILE = '/settings/profile/';

const SETTINGS_PAGES = [
  { name: 'Profile', path: PROFILE, marker: /ACCOUNT DETAILS/i },
  { name: 'Theme Settings', path: '/settings/theme-settings/', marker: /Customize your brand colors/i },
  { name: 'Users', path: '/settings/users/', marker: /User Management/i },
  { name: 'Roles', path: '/settings/roles/', marker: /Role Management/i },
  { name: 'Permission Matrix', path: '/settings/roles/permission-matrix/', marker: /View the complete permission matrix/i },
  { name: 'Workflow', path: '/settings/roles/workflow/', marker: /Build and organize hierarchical/i },
] as const;

const BREAKPOINTS = [
  { name: 'Desktop-1280', width: 1280, height: 800 },
  { name: 'TabletP-768', width: 768, height: 1024 },
  { name: 'Mobile-390', width: 390, height: 844 },
  { name: 'Mobile-320', width: 320, height: 858 },
] as const;

async function gotoProfile(page: Page): Promise<void> {
  await page.goto(PROFILE);
  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByText(/ACCOUNT DETAILS/i).first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1500);
}

/** Measure the profile header: its flex row + the name/avatar geometry. */
async function headerMetrics(page: Page) {
  return page.evaluate(() => {
    const T = (s: string) => s.replace(/\s+/g, ' ').trim();
    const nameEl = Array.from(document.querySelectorAll('*')).find(
      (e) => /^Organization Admin$/i.test(T(e.textContent || '')) && e.children.length === 0,
    ) as HTMLElement | undefined;
    // Header flex row = the flex ancestor of the name that holds the avatar too.
    let row: HTMLElement | null = nameEl ?? null;
    for (let i = 0; i < 6 && row; i++) {
      const cs = getComputedStyle(row);
      if (cs.display === 'flex' && row.getBoundingClientRect().width > 180) break;
      row = row.parentElement;
    }
    const rowCS = row ? getComputedStyle(row) : null;
    const nr = nameEl?.getBoundingClientRect();
    return {
      rowFlexDirection: rowCS?.flexDirection ?? null,
      nameLeft: nr ? Math.round(nr.left) : null,
      nameWidth: nr ? Math.round(nr.width) : null,
    };
  });
}

for (const bp of BREAKPOINTS) {
  test.describe(`Settings responsive · ${bp.name} (${bp.width}×${bp.height})`, () => {
    test.use({ viewport: { width: bp.width, height: bp.height } });

    for (const p of SETTINGS_PAGES) {
      test(`SR · ${p.name} fits the viewport (no page-level horizontal overflow)`, async ({
        page,
      }) => {
        await page.goto(p.path);
        await page.waitForLoadState('domcontentloaded');
        await expect(page.getByText(p.marker).first()).toBeVisible({ timeout: 30_000 });
        await page.waitForTimeout(2500);
        // Poll until the layout settles — a persistent overflow never clears,
        // while a transient one during load/animation does.
        await expect
          .poll(
            () =>
              page.evaluate(
                () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
              ),
            { timeout: 10_000, message: `${p.name} @ ${bp.name} horizontal overflow` },
          )
          .toBeLessThanOrEqual(2);
      });
    }
  });
}

test.describe('Settings/Profile · content visibility', () => {
  for (const bp of BREAKPOINTS) {
    test.describe(`${bp.name}`, () => {
      test.use({ viewport: { width: bp.width, height: bp.height } });
      test('key profile content is visible', async ({ page }) => {
        await gotoProfile(page);
        const body = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
        expect(body).toMatch(/orgadmintest@alt-pulse\.com/i);
        expect(body).toMatch(/ACCOUNT DETAILS/i);
        expect(body).toMatch(/Access Level/i);
      });
    });
  }
});

test.describe('Settings/Profile · mobile header (BUG-19)', () => {
  test.use({ viewport: { width: 320, height: 858 } });

  test('SR-03 · header should stack (not stay a cramped horizontal row) on mobile', async ({
    page,
  }) => {
    test.fail(true, 'BUG-19: profile header stays flex-row and cramps the name/email on mobile');
    await gotoProfile(page);
    const m = await headerMetrics(page);
    // Expected on mobile (when fixed): the avatar/name/email should stack, i.e.
    // the header row switches to a column layout. Under BUG-19 it stays 'row'.
    expect(m.rowFlexDirection).toBe('column');
  });

  test('SR-04 · name/email column is not cramped on mobile', async ({ page }) => {
    test.fail(true, 'BUG-19: the name/email column is squeezed beside a fixed avatar (~110px)');
    await gotoProfile(page);
    const m = await headerMetrics(page);
    // Expected (when fixed): the text should have a comfortable width on a 320px
    // screen. Under BUG-19 it is squeezed into a narrow (~110-130px) column.
    expect(m.nameWidth ?? 0).toBeGreaterThan(200);
  });
});
