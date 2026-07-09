import { test, expect } from '@playwright/test';
import { ModulePage } from '../pages/module.page';
import { ROUTES } from '../data/routes';

/**
 * AI modules — Pulse v1.1.2: Smart Building Agent (chat), AI Insights Engine and
 * Energy Intelligence. Note (per release notes): AI Insights / Recommendations at
 * Site / Org level currently fall back to Building-level data.
 */
test.describe('AI · Smart Building Agent (ai-chat)', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.aiChat);
    await module.goto();
  });

  test('loads the PULSE AI Chatbot', async () => {
    await module.assertLoaded();
  });

  test('greets the Organization Admin and shows quick prompts', async ({ page }) => {
    await expect(page.getByText(/Welcome back, Organization Admin/i)).toBeVisible();
    await expect(page.getByText(/Building Overview|Energy Summary|Active Alerts/i).first()).toBeVisible();
  });

  test('provides a chat input for the user', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"]').first();
    await expect(input).toBeVisible();
    await input.fill('What is the current energy consumption?');
    await expect(input).toHaveValue(/energy consumption/i);
  });
});

test.describe('AI · Insights Engine (ai-insights)', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.aiInsights);
    await module.goto();
  });

  test('loads the AI Insights Engine', async () => {
    await module.assertLoaded();
  });

  test('operates at a building scope (known 1.1.2 fallback)', async ({ page }) => {
    // The active resource scope is persisted as the access level; Org-level AI
    // Insights fall back to building scope in 1.1.2.
    const accessLevel = await page.evaluate(() => localStorage.getItem('pulse-accessLevel'));
    expect(accessLevel).toBe('building');
  });
});

test.describe('AI · Energy Intelligence (energy-savings)', () => {
  let module: ModulePage;

  test.beforeEach(async ({ page }) => {
    module = new ModulePage(page, ROUTES.energySavings);
    await module.goto();
  });

  test('loads Energy Intelligence with optimization framing', async ({ page }) => {
    await module.assertLoaded();
    await expect(page.getByText(/energy optimization opportunities/i).first()).toBeVisible();
  });

  test('stays authenticated after reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(module.heading()).toBeVisible();
  });
});
