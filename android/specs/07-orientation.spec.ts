import { expect, browser } from '@wdio/globals';
import fs from 'node:fs';
import path from 'node:path';
import { ensureForeground, clearLogcat, fatalLogLines, isForeground } from '../utils/device';

/**
 * Categories 4 & 15 (device-level) — Orientation / Tablet.
 *
 * The two Pulse apps differ: STRIVE is landscape-locked (refuses portrait), while
 * DIC Yard supports portrait. This spec verifies the app starts in landscape and
 * that a portrait rotation attempt — whether accepted or refused — never crashes
 * the app.
 *
 * Visual checks (alignment, fonts, overlapping, dark mode) require human review
 * of the captured screenshots — Unity content is not introspectable.
 */
describe('4 & 15. Orientation / Tablet', () => {
  const outDir = path.resolve(process.cwd(), 'android-report', 'orientation');

  before(async () => {
    fs.mkdirSync(outDir, { recursive: true });
    await ensureForeground();
    await clearLogcat();
  });

  it('runs in landscape orientation', async () => {
    await ensureForeground();
    // Establish a known baseline. Landscape-locked apps (STRIVE) may refuse the
    // exact rotation Appium requests but are already landscape; apps that follow
    // device orientation (DIC Yard) will rotate to landscape.
    try {
      await browser.setOrientation('LANDSCAPE');
    } catch {
      /* app locks a specific landscape rotation — already landscape */
    }
    await browser.pause(1000);
    await ensureForeground();
    const orientation = await browser.getOrientation();
    console.log(`App orientation: ${orientation}`);
    await browser.saveScreenshot(path.join(outDir, 'landscape.png'));
    expect(orientation).toBe('LANDSCAPE');
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);
  });

  it('handles a portrait rotation attempt without crashing', async () => {
    // Landscape-locked apps (STRIVE) refuse the rotation; apps that support
    // portrait (DIC Yard) rotate. Both outcomes are acceptable — the app must
    // simply stay alive and in a valid orientation.
    let orientationAfter: string;
    try {
      await browser.setOrientation('PORTRAIT');
    } catch {
      /* app enforces landscape — acceptable */
    }
    await ensureForeground();
    orientationAfter = await browser.getOrientation();
    console.log(`Orientation after portrait attempt: ${orientationAfter}`);
    await browser.saveScreenshot(path.join(outDir, 'after-portrait-attempt.png'));

    expect(['LANDSCAPE', 'PORTRAIT']).toContain(orientationAfter);
    expect(await isForeground()).toBe(true);
    expect(await fatalLogLines()).toEqual([]);

    // Restore landscape for a consistent end state.
    try {
      await browser.setOrientation('LANDSCAPE');
    } catch {
      /* landscape-locked app is already landscape */
    }
  });
});
