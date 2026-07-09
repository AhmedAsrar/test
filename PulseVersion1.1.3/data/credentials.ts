/**
 * Test data — Pulse v1.1.2 (TEST environment).
 *
 * The Organization Admin account is provided by the development team for the
 * 1.1.2_TEST build. Credentials can be overridden through environment variables
 * so they are never hard-required in CI logs.
 */
export interface Credential {
  readonly email: string;
  readonly password: string;
  readonly role?: string;
}

/** Organization Admin — full hierarchy + device access. */
export const ORG_ADMIN: Credential = {
  email: process.env.PULSE_EMAIL || 'orgadmintest@alt-pulse.com',
  password: process.env.PULSE_PASSWORD || 'Pass@#$&123',
  role: 'Organization Admin',
};

/** Primary valid user used across the authenticated suite. */
export const VALID_USER = ORG_ADMIN;

/** Deliberately invalid credentials for negative scenarios. */
export const INVALID_USER: Credential = {
  email: 'no-such-user@alt-pulse.com',
  password: 'WrongPass123!',
};

/**
 * Super Admin — Pulse internal IAM / onboarding portal (build 1.1.3_TEST).
 * Lands on the Super Admin "Overview" dashboard with platform-health cards and
 * the onboarding flow (roles → workflow → invite → SI → org via ThingsBoard).
 */
export const SUPER_ADMIN: Credential = {
  email: process.env.PULSE_SA_EMAIL || 'superadmintest@pulse.com',
  password: process.env.PULSE_SA_PASSWORD || 'PulseSuperadmin@test',
  role: 'Super Admin',
};

/**
 * Scoped Tenant user ("Test QA") — an Organization Admin whose access was
 * restricted (via resource scope) to a single site of ALEC. Used to verify that
 * the Organizational Hierarchy and Device-Type filtering assigned at user
 * creation are correctly enforced across the tenant application.
 */
export const TENANT_USER: Credential = {
  email: process.env.PULSE_TENANT_EMAIL || 'aahamed+12@alectechnologies.com',
  password: process.env.PULSE_TENANT_PASSWORD || 'Test@123',
  role: 'Organization Admin (scoped)',
};

/**
 * Expected resource scope assigned to {@link TENANT_USER} at creation time
 * (read back from `GET /api/user/all`). These are the values the tenant
 * application must reflect once the user logs in.
 */
export const TENANT_SCOPE = {
  organization: 'ALEC',
  sites: ['ALEC DIC YARD'],
  /** Building display names as rendered in-app (Edit-Hierarchy-Names applied). */
  buildings: ['ALEMCO Head Office', 'Whitespace (DIC)'],
  counts: {
    sites: 1,
    buildings: 2,
    floors: 4,
    rooms: 128,
    /** Devices visible within the scoped hierarchy (device-types ∩ rooms). */
    devices: 494,
  },
  /** Device types surfaced in the tenant app (BMS view) + their in-scope counts. */
  deviceTypes: {
    Lighting: 239,
    HVAC: 121,
    'Occupancy Sensor': 118,
    'CO₂ Sensor': 16,
  },
} as const;

/**
 * Platform-tier user ("QA Test") — role **QA Platform Tester**. Platform roles
 * are Pulse-internal and have GLOBAL access to every organisation, hierarchy and
 * device; no resource scope is assigned (an empty `resourceScope` is expected
 * and correct). Used to verify that a platform user can reach all data.
 */
export const PLATFORM_USER: Credential = {
  email: process.env.PULSE_PLATFORM_EMAIL || 'aahamed+10@alectechnologies.com',
  password: process.env.PULSE_PLATFORM_PASSWORD || 'Test@123',
  role: 'QA Platform Tester (platform)',
};

/**
 * Scoped Marina user ("QA Retest") — a platform-tier user (role Facility
 * Manager) whose resource scope restricts them to the ALEC **Marina Plaza**
 * site. Used to verify hierarchy + device-type scope enforcement for a
 * platform-tier user that DOES carry a resource scope.
 */
export const MARINA_USER: Credential = {
  email: process.env.PULSE_MARINA_EMAIL || 'aahamed+11@alectechnologies.com',
  password: process.env.PULSE_MARINA_PASSWORD || 'Test@123',
  role: 'Facility Manager (platform, scoped)',
};

/**
 * Expected resource scope for {@link MARINA_USER} (read back from
 * `GET /api/user/all`) as reflected in the app once the user logs in.
 */
export const MARINA_SCOPE = {
  organization: 'ALEC',
  sites: ['MARINA PLAZA'],
  buildings: ['Marina Plaza'],
  counts: {
    sites: 1,
    buildings: 1,
    floors: 4,
    rooms: 141,
    /** Effective devices visible within the scoped hierarchy. */
    devices: 552,
  },
  /** Device types surfaced in-app for the scope (BMS + Security categories). */
  deviceTypes: {
    Lighting: 235,
    'Occupancy Sensor': 143,
    HVAC: 143,
    'CO₂ Sensor': 10,
    'Water Meter': 2,
    'AC Meter': 11,
    'Access Control': 8,
  },
} as const;

