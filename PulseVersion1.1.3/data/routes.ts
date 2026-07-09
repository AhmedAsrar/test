/**
 * Route map for Pulse v1.1.2 — verified live against the 1.1.2_TEST build.
 * `title` is the exact document.title and `heading` the primary on-page H1/H2.
 */
export interface RouteInfo {
  readonly path: string;
  readonly title: RegExp;
  readonly heading: RegExp;
  /** Pages the dev team flagged as "Integration Pending" in 1.1.2. */
  readonly integrationPending?: boolean;
  /** Pages that render a bare "Work in Progress" placeholder (not yet built). */
  readonly workInProgress?: boolean;
}

export const ROUTES = {
  login: { path: '/login', title: /Pulse \| Login/i, heading: /Welcome back/i },
  dashboard: { path: '/', title: /Portfolio Dashboard/i, heading: /Good (morning|afternoon|evening)/i },
  assetManagement: { path: '/asset-management', title: /Pulse \| ALEC/i, heading: /Asset Management/i },
  overviewMap: { path: '/overview-map', title: /Pulse \| ALEC/i, heading: /Portfolio Performance/i },
  buildingOverview: { path: '/building-overview', title: /Building Overview/i, heading: /ALEC/i },
  orgOverview: { path: '/org-overview', title: /Pulse \| ALEC/i, heading: /ALEC/i },
  reports: { path: '/reports', title: /AI Performance Report|Report/i, heading: /AI Performance Report/i },

  // Notifications (sidebar bell) — currently a "Work in Progress" placeholder in 1.1.2.
  notifications: { path: '/notifications', title: /^$/, heading: /Work in Progress/i, workInProgress: true },

  // Operations
  alarms: { path: '/alarms', title: /Pulse \| Alarms/i, heading: /Alarm Center/i },
  compliance: { path: '/compliance', title: /Compliance & Certification Roadmap/i, heading: /Compliance & Certification Roadmap/i },
  fdd: { path: '/fdd', title: /Fault Detection & Diagnosis/i, heading: /Fault Detection & Diagnosis/i, integrationPending: true },
  startStop: { path: '/start-stop', title: /Optimized Start\/Stop/i, heading: /HVAC Optimization/i, integrationPending: true },
  smartCx: { path: '/smart-cx', title: /Smart Commissioning/i, heading: /Smart Commissioning/i, integrationPending: true },
  maintenance: { path: '/maintenance', title: /Pulse \| Maintenance/i, heading: /Work Orders/i, integrationPending: true },
  maintenanceCalendar: { path: '/maintenance-calendar', title: /Maintenance Calendar/i, heading: /Maintenance Calendar/i, integrationPending: true },

  // AI
  aiChat: { path: '/ai-chat', title: /Smart Building Agent/i, heading: /PULSE AI Chatbot/i },
  aiInsights: { path: '/ai-insights', title: /AI Insights Engine/i, heading: /AI Insights Engine/i },
  energySavings: { path: '/energy-savings', title: /Energy Saving Opportunities/i, heading: /Energy Intelligence/i },

  // Settings
  users: { path: '/settings/users', title: /Pulse \| Settings/i, heading: /User Management/i },
  roles: { path: '/settings/roles', title: /Pulse \| Settings/i, heading: /Role Management/i },
  permissionMatrix: { path: '/settings/roles/permission-matrix', title: /Permission Matrix/i, heading: /Permission Matrix/i },
  workflow: { path: '/settings/roles/workflow', title: /Workflow Management/i, heading: /Workflow Management/i },
  themeSettings: { path: '/settings/theme-settings', title: /Theme Settings/i, heading: /Theme Colors/i },
  profile: { path: '/settings/profile', title: /Pulse \| Profile/i, heading: /Organization Admin|Profile/i },
} as const satisfies Record<string, RouteInfo>;

/** Every authenticated route — used by navigation / access-control sweeps. */
export const ALL_ROUTES: RouteInfo[] = Object.values(ROUTES).filter((r) => r.path !== '/login');

/** Protected routes that must redirect an anonymous visitor to /login. */
export const PROTECTED_ROUTES: RouteInfo[] = ALL_ROUTES;
