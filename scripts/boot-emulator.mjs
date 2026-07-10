// @ts-check
/**
 * Boots an Android emulator (AVD) and waits until it is fully ready for tests.
 *
 * Usage:
 *   node scripts/boot-emulator.mjs              # boots ANDROID_AVD or the first AVD
 *   node scripts/boot-emulator.mjs Pixel_7_API_34
 *
 * Env vars:
 *   ANDROID_AVD   - name of the AVD to boot (overridden by the CLI arg)
 *   ANDROID_HOME  - Android SDK root (required to locate emulator/adb)
 *
 * If a device/emulator is already connected, it exits without starting a new one.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const sdkRoot = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if (!sdkRoot) {
  console.error('✖ ANDROID_HOME is not set. Install the Android SDK and set ANDROID_HOME.');
  process.exit(1);
}

const exe = (name) => (process.platform === 'win32' ? `${name}.exe` : name);
const emulatorBin = path.join(sdkRoot, 'emulator', exe('emulator'));
const adbBin = path.join(sdkRoot, 'platform-tools', exe('adb'));

for (const [label, bin] of [['emulator', emulatorBin], ['adb', adbBin]]) {
  if (!existsSync(bin)) {
    console.error(`✖ Could not find ${label} at ${bin}. Check your Android SDK install.`);
    process.exit(1);
  }
}

const run = (bin, args) => spawnSync(bin, args, { encoding: 'utf8' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connectedDevices() {
  const out = run(adbBin, ['devices']).stdout || '';
  return out
    .split('\n')
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l.endsWith('\tdevice'))
    .map((l) => l.split('\t')[0]);
}

async function main() {
  if (connectedDevices().length > 0) {
    console.log('✔ A device/emulator is already connected. Skipping boot.');
    return;
  }

  const avds = (run(emulatorBin, ['-list-avds']).stdout || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (avds.length === 0) {
    console.error('✖ No AVDs found. Create one in Android Studio > Device Manager.');
    process.exit(1);
  }

  const requested = process.argv[2] || process.env.ANDROID_AVD;
  const avd = requested || avds[0];
  if (requested && !avds.includes(requested)) {
    console.error(`✖ AVD "${requested}" not found. Available: ${avds.join(', ')}`);
    process.exit(1);
  }

  console.log(`▶ Booting emulator: ${avd}`);
  const child = spawn(emulatorBin, ['-avd', avd, '-no-snapshot-save', '-no-boot-anim'], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();

  const timeoutMs = 180_000;
  const start = Date.now();
  process.stdout.write('… waiting for device to come online');
  while (connectedDevices().length === 0) {
    if (Date.now() - start > timeoutMs) {
      console.error('\n✖ Timed out waiting for the emulator to appear in `adb devices`.');
      process.exit(1);
    }
    process.stdout.write('.');
    await sleep(3000);
  }
  console.log('\n✔ Device online. Waiting for full boot…');

  run(adbBin, ['wait-for-device']);
  while (true) {
    if (Date.now() - start > timeoutMs) {
      console.error('✖ Timed out waiting for sys.boot_completed.');
      process.exit(1);
    }
    const booted = (run(adbBin, ['shell', 'getprop', 'sys.boot_completed']).stdout || '').trim();
    if (booted === '1') break;
    await sleep(3000);
  }

  run(adbBin, ['shell', 'input', 'keyevent', '82']); // unlock screen
  run(adbBin, ['shell', 'locksettings', 'set-disabled', 'true']); // disable keyguard
  run(adbBin, ['shell', 'wm', 'dismiss-keyguard']);
  console.log('✔ Emulator is booted and ready.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
