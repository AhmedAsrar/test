import { $ } from '@wdio/globals';

/**
 * Base screen with shared helpers for all Android page objects.
 */
export default class AppScreen {
  /**
   * Wait until an element located by the given accessibility id is displayed.
   */
  protected async byAccessibilityId(id: string) {
    const el = await $(`~${id}`);
    await el.waitForDisplayed({ timeout: 20_000 });
    return el;
  }

  /**
   * Wait until an element located by the given resource-id is displayed.
   */
  protected async byResourceId(resourceId: string) {
    const el = await $(`android=new UiSelector().resourceId("${resourceId}")`);
    await el.waitForDisplayed({ timeout: 20_000 });
    return el;
  }

  /**
   * Wait until an element containing the given text is displayed.
   */
  protected async byText(text: string) {
    const el = await $(`android=new UiSelector().textContains("${text}")`);
    await el.waitForDisplayed({ timeout: 20_000 });
    return el;
  }
}
