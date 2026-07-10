import { expect, browser } from '@wdio/globals';
import { ensureForeground, clearLogcat, fatalLogLines, shell, isForeground, isWirelessDevice } from '../utils/device';

/**
 * Category 12 — Network Testing.
 * Toggles Wi-Fi / data / airplane mode via adb and verifies the app handles the
 * transitions gracefully (stays alive, no crash) and recovers when connectivity
 * returns. Correct in-app retry/error messaging must be verified manually (Unity
 * canvas) — screenshots are captured to help.
 *
 * IMPORTANT: these tests are automatically skipped when the device is connected
 * over **wireless adb**, because disabling Wi-Fi/airplane mode would drop the adb
 * connection itself. Run this category over a **USB** connection.
 */
describe('12. Network Testing', function () {
  let wireless = false;

  before(() => {
    wireless = isWirelessDevice();
  });

  beforeEach(async function () {
    if (wireless) {
      this.skip(); // cannot toggle Wi-Fi over a wireless adb connection
    }
    await ensureForeground();
    await clearLogcat();
  });

  afterEach(async () => {
    if (wireless) return;
    // Always restore connectivity after each test.
    await shell('svc', ['wifi', 'enable']);
    await shell('svc', ['data', 'enable']);
    await shell('cmd', ['connectivity', 'airplane-mode', 'disable']);
    await browser.pause(2000);
  });

  it('handles Wi-Fi OFF then ON (reconnect)', async () => {
    await shell('svc', ['wifi', 'disable']);
    await browser.pause(4000);
    await browser.saveScreenshot('android-report/network-offline.png');
    expect(await isForeground()).toBe(true);

    await shell('svc', ['wifi', 'enable']);
    await browser.pause(5000);
    await browser.saveScreenshot('android-report/network-reconnected.png');

    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('handles full airplane mode ON then OFF', async () => {
    await shell('cmd', ['connectivity', 'airplane-mode', 'enable']);
    await browser.pause(4000);
    expect(await isForeground()).toBe(true);

    await shell('cmd', ['connectivity', 'airplane-mode', 'disable']);
    await browser.pause(5000);

    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });
});
