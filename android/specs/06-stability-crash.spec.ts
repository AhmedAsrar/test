import { expect, browser } from '@wdio/globals';
import { APP_PKG, ensureForeground, clearLogcat, fatalLogLines, screenCenter, tap } from '../utils/device';

/**
 * Category 14 — Crash / Stability.
 * Performs stress actions (rapid taps, rotations, minimize/restore, a monkey
 * burst, and a short background) and asserts no fatal crash or ANR occurred and
 * the app is still usable afterwards.
 */
describe('14. Crash / Stability', () => {
  before(async () => {
    await ensureForeground();
    await clearLogcat();
  });

  it('withstands rapid taps', async () => {
    const { x, y } = await screenCenter();
    for (let i = 0; i < 25; i++) {
      await tap(x, y);
    }
    expect(await fatalLogLines()).toEqual([]);
  });

  it('withstands repeated rotation attempts', async () => {
    // The Pulse app is landscape-locked, so some rotations are refused by the
    // OS ("rotation cannot be changed ... locked programmatically"). That is
    // expected — the point of this test is that such attempts do not crash the
    // app, so rotation errors are tolerated.
    for (const o of ['LANDSCAPE', 'PORTRAIT', 'LANDSCAPE', 'PORTRAIT'] as const) {
      try {
        await browser.setOrientation(o);
      } catch {
        /* app enforces landscape — ignore the rejected rotation */
      }
      await browser.pause(800);
    }
    await ensureForeground();
    expect(await fatalLogLines()).toEqual([]);
  });

  it('withstands a monkey event burst', async () => {
    // 200 pseudo-random UI events constrained to the app package.
    await browser.execute('mobile: shell', {
      command: 'monkey',
      args: ['-p', APP_PKG, '--throttle', '80', '--pct-syskeys', '0', '-v', '200'],
    });
    await browser.pause(1500);
    await ensureForeground();
    expect(await fatalLogLines()).toEqual([]);
  });

  it('withstands minimize / restore cycles', async () => {
    for (let i = 0; i < 3; i++) {
      await browser.background(3);
      await ensureForeground();
    }
    expect(await browser.getCurrentPackage()).toBe(APP_PKG);
    expect(await fatalLogLines()).toEqual([]);
  });
});
