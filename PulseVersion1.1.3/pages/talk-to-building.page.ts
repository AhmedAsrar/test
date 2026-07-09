import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ROUTES } from '../data/routes';

/**
 * Talk to Building — Smart Building Agent (`/ai-chat`) — Pulse v1.1.2.
 *
 * An n8n-backed conversational assistant ("PULSE AI Chatbot") with a message
 * composer, quick-prompt chips and streamed AI answers about the building.
 */
export class TalkToBuildingPage extends BasePage {
  readonly input: Locator;
  readonly sendButton: Locator;

  constructor(page: Page) {
    super(page, ROUTES.aiChat);
    this.input = page.getByPlaceholder(/Ask me anything about your building/i);
    this.sendButton = page.locator('.chat-input-send-button').first();
  }

  quickPrompt(name: string): Locator {
    return this.page.getByText(name, { exact: true }).filter({ visible: true }).first();
  }

  /** Type a message and send it. */
  async send(message: string): Promise<void> {
    await this.input.fill(message);
    await this.sendButton.click();
  }

  /** All rendered user + assistant chat messages. */
  messages(): Locator {
    return this.page.locator('.chat-message');
  }
}
