import { expect, browser } from '@wdio/globals';
import fs from 'node:fs';
import path from 'node:path';
import { APP_PKG, isInstalled, ensureForeground, clearLogcat, fatalLogLines } from '../utils/device';

/**
 * Category 1 — Installation & Launch.
 * Verifies the app is installed, launches, reaches the foreground, and does not
 * crash on startup. Captures a splash/launch screenshot for manual review.
 */
describe('1. Installation & Launch', () => {
  it('is installed on the device', async () => {
    expect(await isInstalled()).toBe(true);
  });

  it('launches and reaches the foreground without crashing', async () => {
    await clearLogcat();
    // Appium already launches the app at session start; ensure it is foregrounded.
    await ensureForeground();

    expect(await browser.getCurrentPackage()).toBe(APP_PKG);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('captures the splash/launch screen', async () => {
    await ensureForeground();
    await browser.pause(3000);
    const outDir = path.resolve(process.cwd(), 'android-report');
    fs.mkdirSync(outDir, { recursive: true });
    await browser.saveScreenshot(path.join(outDir, '01-launch.png'));
  });
});
