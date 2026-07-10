import { browser } from '@wdio/globals';

/**
 * Black-box device/app helpers for the Pulse (Unity) app.
 *
 * The app renders its UI on a single Unity SurfaceView, so these helpers work
 * at the device level (adb via `mobile: shell`) and with screen-coordinate
 * gestures rather than element locators.
 */

export const APP_PKG = process.env.ANDROID_APP_PACKAGE || 'com.ALECTechnologies.PulseSTRIVE';
export const APP_ACTIVITY =
  process.env.ANDROID_APP_ACTIVITY || 'com.unity3d.player.UnityPlayerGameActivity';

/** Run an adb shell command on the device (requires Appium relaxedSecurity). */
export async function shell(command: string, args: string[] = []): Promise<string> {
  const out = (await browser.execute('mobile: shell', { command, args })) as unknown;
  return typeof out === 'string' ? out : JSON.stringify(out);
}

/** True if the app-under-test is currently in the foreground. */
export async function isForeground(): Promise<boolean> {
  return (await browser.getCurrentPackage()) === APP_PKG;
}

/**
 * True if the device is connected over wireless adb (Wi-Fi). Toggling Wi-Fi /
 * airplane mode on such a device would drop the adb connection, so network
 * tests must be skipped unless connected via USB.
 */
export function isWirelessDevice(): boolean {
  const caps = browser.capabilities as Record<string, unknown>;
  const udid = String(caps?.deviceUDID || process.env.ANDROID_UDID || '');
  return /_adb-tls-connect|_adb\._tcp|^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(udid);
}

/** Bring the app to the foreground and wait until it is resumed (with retries). */
export async function ensureForeground(timeout = 90_000): Promise<void> {
  const deadline = Date.now() + timeout;
  let lastPkg = '';
  while (Date.now() < deadline) {
    try {
      await browser.activateApp(APP_PKG);
      await browser.waitUntil(() => isForeground(), { timeout: 12_000, interval: 1_500 });
      return;
    } catch {
      // Cold-start under ARM translation can bounce to the launcher; retry.
      lastPkg = await browser.getCurrentPackage().catch(() => 'unknown');
      await browser.pause(1_500);
    }
  }
  throw new Error(
    `App ${APP_PKG} did not reach the foreground within ${timeout}ms (last package: ${lastPkg})`,
  );
}

/** Clear the device logcat buffer (call before an action you want to audit). */
export async function clearLogcat(): Promise<void> {
  await shell('logcat', ['-c']);
}

/** Return recent fatal/ANR log lines (empty array => no crash detected). */
export async function fatalLogLines(): Promise<string[]> {
  const log = await shell('logcat', ['-d', '-v', 'brief']);
  return log
    .split('\n')
    .filter((l) => /FATAL EXCEPTION|Fatal signal|ANR in |signal 11 \(SIGSEGV\)|signal 6 \(SIGABRT\)/i.test(l));
}

/** Total PSS memory (KB) used by the app process, or NaN if unavailable. */
export async function totalPssKb(): Promise<number> {
  const out = await shell('dumpsys', ['meminfo', APP_PKG]);
  const m = out.match(/^\s*TOTAL(?:\s+PSS)?\s+(\d+)/m) || out.match(/TOTAL:?\s+(\d+)/);
  return m ? parseInt(m[1], 10) : NaN;
}

/** Cold-start time (ms) reported by `am start -W` after terminating the app. */
export async function coldStartMs(): Promise<number> {
  await forceStop();
  const out = await shell('am', ['start', '-W', '-n', `${APP_PKG}/${APP_ACTIVITY}`]);
  const m = out.match(/TotalTime:\s*(\d+)/);
  return m ? parseInt(m[1], 10) : NaN;
}

/** Force-stop the app process (adb `am force-stop`). */
export async function forceStop(): Promise<void> {
  await shell('am', ['force-stop', APP_PKG]);
}

/** True if the app package is installed on the device. */
export async function isInstalled(): Promise<boolean> {
  return browser.isAppInstalled(APP_PKG);
}

/** Center point of the screen, used as a safe gesture target on the canvas. */
export async function screenCenter(): Promise<{ x: number; y: number; width: number; height: number }> {
  const { width, height } = await browser.getWindowSize();
  return { x: Math.round(width / 2), y: Math.round(height / 2), width, height };
}

/** Single tap at (x, y). */
export async function tap(x: number, y: number): Promise<void> {
  await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x, y })
    .down()
    .pause(60)
    .up()
    .perform();
}

/** Long press at (x, y) for the given duration. */
export async function longPress(x: number, y: number, ms = 1200): Promise<void> {
  await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x, y })
    .down()
    .pause(ms)
    .up()
    .perform();
}

/** Swipe from one point to another. */
export async function swipe(x1: number, y1: number, x2: number, y2: number, ms = 400): Promise<void> {
  await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: x1, y: y1 })
    .down()
    .pause(50)
    .move({ duration: ms, x: x2, y: y2 })
    .up()
    .perform();
}

/** Two-finger pinch (zoom out) or spread (zoom in) around the screen center. */
export async function pinch(zoomIn: boolean, ms = 400): Promise<void> {
  const { x, y } = await screenCenter();
  const near = 120;
  const far = 360;
  const [startOffset, endOffset] = zoomIn ? [near, far] : [far, near];

  const fingerA = browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: x - startOffset, y })
    .down()
    .pause(50)
    .move({ duration: ms, x: x - endOffset, y })
    .up();

  const fingerB = browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: x + startOffset, y })
    .down()
    .pause(50)
    .move({ duration: ms, x: x + endOffset, y })
    .up();

  await browser.actions([fingerA, fingerB]);
}
