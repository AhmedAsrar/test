import { expect, browser } from '@wdio/globals';
import { APP_PKG, ensureForeground, clearLogcat, fatalLogLines, isForeground } from '../utils/device';

/**
 * Category 13 — Interruptions.
 * Sends the app to background via Home / Recent apps / lock, then resumes it and
 * verifies it recovers to the foreground without crashing.
 */
describe('13. Interruptions', () => {
  beforeEach(async () => {
    await ensureForeground();
    await clearLogcat();
  });

  it('survives Home button then resume', async () => {
    await browser.execute('mobile: pressKey', { keycode: 3 }); // HOME
    await browser.pause(1500);
    await ensureForeground();
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('survives Recent apps then resume', async () => {
    await browser.execute('mobile: pressKey', { keycode: 187 }); // APP_SWITCH
    await browser.pause(1500);
    await browser.execute('mobile: pressKey', { keycode: 3 }); // HOME to leave overview
    await ensureForeground();
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('survives background for a few seconds', async () => {
    await browser.background(5);
    await ensureForeground();
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('survives lock and unlock', async () => {
    await browser.lock();
    await browser.pause(1500);
    await browser.unlock();
    await ensureForeground();
    expect(await browser.getCurrentPackage()).toBe(APP_PKG);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('survives opening the notification shade', async () => {
    await browser.openNotifications();
    await browser.pause(1200);
    await browser.execute('mobile: pressKey', { keycode: 4 }); // BACK to close shade
    await ensureForeground();
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });
});
