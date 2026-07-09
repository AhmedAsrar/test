import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the Pulse v1.1.2 (TEST) end-to-end suite.
 *
 * Target build : 1.1.2_TEST
 * Environment  : https://test.alt-pulse.com/
 *
 * Run from the workspace root:
 *   npx playwright test --config="Pulse version 1.1.2/playwright.config.ts"
 */
export const STORAGE_STATE = 'Pulse version 1.1.2/.auth/user.json';
export const SUPER_ADMIN_STORAGE_STATE = 'Pulse version 1.1.2/.auth/superadmin.json';
export const TENANT_STORAGE_STATE = 'Pulse version 1.1.2/.auth/tenant.json';
export const PLATFORM_STORAGE_STATE = 'Pulse version 1.1.2/.auth/platform.json';
export const MARINA_STORAGE_STATE = 'Pulse version 1.1.2/.auth/marina.json';

const baseURL = process.env.APP_URL || 'https://test.alt-pulse.com';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 4,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL,
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    headless: true,
  },

  projects: [
    /* 1. Authenticate once; persist localStorage tokens for the whole suite. */
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },

    /* 2. Anonymous project – login form + access-control tests (NO stored session). */
    {
      name: 'anonymous',
      testMatch: /.*\.anon\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    /* 3. Authenticated functional suite – every other spec reuses the session. */
    {
      name: 'authenticated',
      testIgnore: /(.*\.anon\.spec\.ts|.*\.setup\.ts|.*\.superadmin\.spec\.ts|.*\.tenant\.spec\.ts|.*\.platform\.spec\.ts|.*\.marina\.spec\.ts)/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: STORAGE_STATE,
      },
    },

    /* 4. Super Admin auth – logs in to the IAM / onboarding portal (1.1.3_TEST). */
    {
      name: 'superadmin-setup',
      testMatch: /superadmin\.setup\.ts/,
    },

    /* 5. Super Admin RBAC / IAM onboarding suite. */
    {
      name: 'superadmin',
      testMatch: /.*\.superadmin\.spec\.ts/,
      dependencies: ['superadmin-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: SUPER_ADMIN_STORAGE_STATE,
      },
    },

    /* 6. Scoped Tenant user auth (Organization Admin restricted to one site). */
    {
      name: 'tenant-setup',
      testMatch: /tenant\.setup\.ts/,
    },

    /* 7. Scoped Tenant suite — verifies hierarchy + device-type scope enforcement. */
    {
      name: 'tenant',
      testMatch: /.*\.tenant\.spec\.ts/,
      dependencies: ['tenant-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: TENANT_STORAGE_STATE,
      },
    },

    /* 8. Platform user auth (platform-tier role with global access, no scope). */
    {
      name: 'platform-setup',
      testMatch: /platform\.setup\.ts/,
    },

    /* 9. Platform user suite — verifies global access for a platform-tier user. */
    {
      name: 'platform',
      testMatch: /.*\.platform\.spec\.ts/,
      dependencies: ['platform-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: PLATFORM_STORAGE_STATE,
      },
    },

    /* 10. Scoped Marina user auth (platform-tier Facility Manager, scoped to Marina Plaza). */
    {
      name: 'marina-setup',
      testMatch: /marina\.setup\.ts/,
    },

    /* 11. Scoped Marina suite — hierarchy + device-type scope + functional flow. */
    {
      name: 'marina',
      testMatch: /.*\.marina\.spec\.ts/,
      dependencies: ['marina-setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: MARINA_STORAGE_STATE,
      },
    },
  ],
});
