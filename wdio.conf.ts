import 'dotenv/config';
import path from 'node:path';
import type { Options } from '@wdio/types';

/**
 * WebdriverIO + Appium configuration for native Android app testing.
 *
 * APKs are expected in the ./android/apps folder. Override with env vars:
 *   ANDROID_APP        - absolute/relative path to the .apk under test
 *   ANDROID_DEVICE     - deviceName / avd (default: "Android Emulator")
 *   ANDROID_PLATFORM_VERSION - Android OS version (optional)
 *   APPIUM_HOST / APPIUM_PORT - Appium server location (defaults localhost:4723)
 */

const appsDir = path.resolve(process.cwd(), 'android', 'apps');
const defaultApp = path.join(appsDir, 'Pulse - STRIVE (1.1.0).apk');
const appPath = process.env.ANDROID_APP
  ? path.resolve(process.env.ANDROID_APP)
  : defaultApp;

export const config: Options.Testrunner = {
  runner: 'local',

  specs: ['./android/specs/**/*.spec.ts'],
  exclude: [],

  maxInstances: 1,

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE || 'Android Emulator',
      ...(process.env.ANDROID_PLATFORM_VERSION
        ? { 'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION }
        : {}),
      ...(process.env.ANDROID_UDID ? { 'appium:udid': process.env.ANDROID_UDID } : {}),
      'appium:app': appPath,
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      'appium:androidInstallTimeout': 120_000,
      'appium:appWaitActivity': '*',
      'appium:appWaitDuration': 60_000,
      'appium:noReset': true,
    },
  ],

  logLevel: 'info',
  bail: 0,
  waitforTimeout: 15_000,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 3,

  // Starts/stops the Appium server automatically around the test run.
  services: [
    [
      'appium',
      {
        args: {
          address: process.env.APPIUM_HOST || '127.0.0.1',
          port: Number(process.env.APPIUM_PORT || 4723),
          relaxedSecurity: true,
        },
      },
    ],
  ],

  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),

  framework: 'mocha',
  reporters: ['spec'],

  mochaOpts: {
    ui: 'bdd',
    timeout: 120_000,
  },
};
