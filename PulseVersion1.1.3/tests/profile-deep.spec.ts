import { test, expect } from '@playwright/test';
import { ProfilePage } from '../pages/profile.page';

/**
 * Settings › Profile (`/settings/profile`) — deep functional pass (Pulse v1.1.2).
 *
 * Read-only account page: identity header + status badges, an ACCOUNT DETAILS
 * card, and a RECENT ACTIVITY feed in its own independently-scrollable panel.
 * There are no editable controls on this page (view-only), so the pass focuses
 * on data presence, the badges, and the Recent Activity scroll behaviour.
 */

test.describe('Profile · Shell & account details', () => {
  let profile: ProfilePage;

  test.beforeEach(async ({ page }) => {
    profile = new ProfilePage(page);
    await profile.goto();
    await profile.assertReady();
  });

  test('loads with the correct title, heading and email', async ({ page }) => {
    await expect(page).toHaveTitle(/Pulse \| Profile/i);
    await expect(profile.header()).toBeVisible();
    await expect(profile.email()).toBeVisible();
  });

  test('shows the status badges (Role · Active · Access level)', async () => {
    await expect(profile.badge(/^Organization Admin$/i).first()).toBeVisible();
    await expect(profile.badge(/^Active$/i)).toBeVisible();
    await expect(profile.badge(/^building$/i)).toBeVisible();
  });

  test('renders all account detail fields', async ({ page }) => {
    await expect(page.getByText(/ACCOUNT DETAILS/i).first()).toBeVisible();
    for (const label of ['Email', 'Role', 'Access Level', 'Organization', 'Last Login', 'Member Since']) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }
  });

  test('account detail values match the signed-in admin', async ({ page }) => {
    // Values hydrate from the profile API slightly after the labels; poll the
    // rendered text so the assertion is resilient to that lag.
    await expect
      .poll(
        async () => {
          const t = await page.evaluate(() => document.body.innerText);
          return (
            /orgadmintest@alt-pulse\.com/i.test(t) && // Email
            /\bALEC\b/.test(t) && // Organization
            /\d{1,2}\/\d{1,2}\/\d{4}/.test(t) // Last Login / Member Since (locale-dependent M/D/YYYY or DD/MM/YYYY)
          );
        },
        { timeout: 30_000 },
      )
      .toBe(true);
  });

  test('account fields are read-only (only the avatar is editable)', async ({ page }) => {
    // The only interactive control is the avatar "Change profile picture" button;
    // the account detail fields expose no edit / save / change-password / logout.
    await expect(page.getByRole('button', { name: /change profile picture/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^edit$|^save$|update|change password|logout|sign out/i })).toHaveCount(0);
  });

  test('shows the app footer build tag', async ({ page }) => {
    await expect(page.getByText(/v1\.1\.2_TEST/i).first()).toBeVisible();
  });
});

test.describe('Profile · Recent Activity feed', () => {
  let profile: ProfilePage;

  test.beforeEach(async ({ page }) => {
    profile = new ProfilePage(page);
    await profile.goto();
    await profile.assertReady();
    await expect(profile.recentActivityHeading()).toBeVisible({ timeout: 30_000 });
  });

  test('renders the activity feed with timestamped entries', async ({ page }) => {
    await expect(profile.recentActivityHeading()).toBeVisible();
    expect(await profile.activityCount()).toBeGreaterThan(0);
    await expect(page.getByText(/\d+\s*(?:d|h|m|min)\s*ago/i).first()).toBeVisible();
  });

  test('lists recognised activity types', async ({ page }) => {
    await expect(
      page.getByText(/Saved .*draft|Created a (role|workflow)|Activated a user|Deactivated a user|Registered a user/i).first(),
    ).toBeVisible();
  });

  test('the feed is an independently-scrollable panel', async () => {
    const s = await profile.activityScroll();
    // The container is taller than its visible area (scrollable).
    expect(s.scrollHeight).toBeGreaterThan(s.clientHeight);
    expect(s.clientHeight).toBeGreaterThan(0);
  });

  test('scrolling the feed moves the panel, not the page', async () => {
    const before = await profile.activityScroll();
    await profile.scrollActivity(1); // scroll panel to the bottom
    const after = await profile.activityScroll();
    expect(after.scrollTop).toBeGreaterThan(before.scrollTop);
    // The page itself must not have scrolled while the inner panel did.
    expect(after.pageScrollY).toBe(before.pageScrollY);
  });

  test('the feed scrolls back to the top (edge)', async () => {
    await profile.scrollActivity(1);
    await profile.scrollActivity(0);
    const s = await profile.activityScroll();
    expect(s.scrollTop).toBe(0);
  });

  test('the feed does not lazy-load more rows on scroll (fixed recent set)', async () => {
    const before = await profile.activityCount();
    await profile.scrollActivity(1);
    const after = await profile.activityCount();
    expect(after).toBe(before);
  });
});
