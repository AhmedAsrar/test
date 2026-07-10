import { expect, browser } from '@wdio/globals';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP_PKG,
  ensureForeground,
  clearLogcat,
  fatalLogLines,
  screenCenter,
  tap,
  longPress,
  swipe,
  pinch,
} from '../utils/device';

/**
 * Category 6 — Touch Gestures.
 * Exercises single/double tap, long press, swipe, and pinch on the Unity canvas
 * using screen coordinates, and asserts the app stays alive (no crash/exit).
 *
 * Note: because Unity draws to one SurfaceView, we cannot assert on individual
 * in-app elements — the assertion is that gestures are accepted without crashing
 * and the app remains in the foreground. Screenshots are saved for manual review.
 */
describe('6. Touch Gestures', () => {
  const outDir = path.resolve(process.cwd(), 'android-report', 'gestures');

  before(async () => {
    fs.mkdirSync(outDir, { recursive: true });
    await ensureForeground();
    await clearLogcat();
  });

  afterEach(async function () {
    const name = this.currentTest?.title.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    await browser.saveScreenshot(path.join(outDir, `${name}.png`));
  });

  async function assertStillAlive() {
    expect(await browser.getCurrentPackage()).toBe(APP_PKG);
    expect(await fatalLogLines()).toEqual([]);
  }

  it('single tap', async () => {
    const { x, y } = await screenCenter();
    await tap(x, y);
    await assertStillAlive();
  });

  it('double tap', async () => {
    const { x, y } = await screenCenter();
    await tap(x, y);
    await browser.pause(120);
    await tap(x, y);
    await assertStillAlive();
  });

  it('long press', async () => {
    const { x, y } = await screenCenter();
    await longPress(x, y, 1200);
    await assertStillAlive();
  });

  it('swipe (left, right, up, down)', async () => {
    const { x, y, width, height } = await screenCenter();
    await swipe(width * 0.8, y, width * 0.2, y); // left
    await swipe(width * 0.2, y, width * 0.8, y); // right
    await swipe(x, height * 0.8, x, height * 0.2); // up
    await swipe(x, height * 0.2, x, height * 0.8); // down
    await assertStillAlive();
  });

  it('pinch zoom in and out', async () => {
    await pinch(true);
    await browser.pause(300);
    await pinch(false);
    await assertStillAlive();
  });
});
