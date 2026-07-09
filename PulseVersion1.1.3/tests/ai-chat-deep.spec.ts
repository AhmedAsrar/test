import { test, expect } from '@playwright/test';
import { TalkToBuildingPage } from '../pages/talk-to-building.page';

/**
 * Talk to Building — Smart Building Agent (`/ai-chat`) deep pass (Pulse v1.1.2).
 * The AI answers are streamed by an external n8n agent, so response assertions
 * wait for a new bot message rather than specific content.
 */
test.describe('Talk to Building · Smart Building Agent', () => {
  let ttb: TalkToBuildingPage;

  test.beforeEach(async ({ page }) => {
    ttb = new TalkToBuildingPage(page);
    await ttb.goto();
    await expect(ttb.input).toBeVisible({ timeout: 30_000 });
  });

  /* ───────────────────────────── POSITIVE ───────────────────────────── */
  test('loads the Smart Building Agent with greeting and quick prompts', async ({ page }) => {
    await expect(page).toHaveTitle(/Smart Building Agent/i);
    await expect(page.getByText(/Welcome back, Organization Admin/i)).toBeVisible();
    for (const chip of ['Building Overview', 'Energy Summary', 'Active Alerts', 'IEQ Status', 'Quick Report']) {
      await expect(ttb.quickPrompt(chip)).toBeVisible();
    }
  });

  test('sends a typed message and echoes it into the conversation', async ({ page }) => {
    const message = 'Playwright automated question 98765';
    await ttb.send(message);
    await expect(page.getByText(message).first()).toBeVisible({ timeout: 15_000 });
    await expect(ttb.input).toHaveValue('');
  });

  test('the agent responds to a question', async ({ page }) => {
    const before = await page.locator('.chat-message-from-bot').count();
    await ttb.send('What is the current energy consumption?');
    // A new assistant message (streamed "Analyzing…" then the answer) appears.
    await expect
      .poll(async () => page.locator('.chat-message-from-bot').count(), { timeout: 60_000 })
      .toBeGreaterThan(before);
  });

  test('a quick prompt sends its query', async ({ page }) => {
    await ttb.quickPrompt('IEQ Status').click();
    await expect(
      page.locator('.chat-message-from-user').filter({ hasText: /IEQ/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  });

  /* ───────────────────────────── NEGATIVE / EDGE ───────────────────────────── */
  test('disables the send button when the composer is empty', async ({ page }) => {
    // Empty composer -> send is disabled (cannot submit a blank message).
    await ttb.input.fill('');
    await expect(ttb.sendButton).toBeDisabled();
    // Typing real text enables it again.
    await ttb.input.fill('hello');
    await expect(ttb.sendButton).toBeEnabled();
    await ttb.input.fill('');
    await expect(ttb.sendButton).toBeDisabled();
  });

  test('handles a very long message without breaking the composer', async ({ page }) => {
    const long = 'Tell me about the building. '.repeat(30);
    await ttb.send(long);
    await expect(ttb.input).toHaveValue('');
    await expect(page.locator('.chat-message-from-user').last()).toBeVisible();
  });

  test('stays on the chat after a reload', async ({ page }) => {
    await page.reload();
    await expect(page).not.toHaveURL(/login/);
    await expect(page).toHaveTitle(/Smart Building Agent/i);
  });
});
