# Pulse v1.1.2 — End-to-End Test Suite

Automated Playwright suite validating the **1.1.2_TEST** build deployed to
`https://test.alt-pulse.com/`.

## What it covers

| Area | Spec | Scenarios |
|------|------|-----------|
| Authentication | `tests/login.anon.spec.ts` | positive / negative / edge |
| Access control | `tests/access-control.anon.spec.ts` | anonymous redirect for every protected route |
| Portfolio Dashboard | `tests/dashboard.spec.ts` | KPIs, hierarchy, alarms, carousel |
| Navigation / smoke | `tests/navigation.spec.ts` | every module reachable + reload stability |
| Asset Management | `tests/asset-management.spec.ts` | org scope, BMS, buildings |
| Overview Map | `tests/overview-map.spec.ts` | consumption totals, 2D/3D |
| Reports | `tests/reports.spec.ts` | AI Performance Report |
| AI modules | `tests/ai-modules.spec.ts` | chat, insights, energy intelligence |
| Operations | `tests/operations.spec.ts` | compliance + integration-pending modules |
| User Management | `tests/user-management.spec.ts` | invite flow (no submit) |
| Role Management | `tests/role-management.spec.ts` | create-role flow (no submit) |
| Settings (misc) | `tests/settings-misc.spec.ts` | permission matrix, workflow, theme, profile |
| RBAC | `tests/rbac.spec.ts` | Organization Admin full-scope validation |

Full manual/automated test-case matrix: [`docs/Pulse_1.1.2_Test_Cases.md`](docs/Pulse_1.1.2_Test_Cases.md).

## Running

Install once at the workspace root (`@playwright/test` is already a dependency):

```powershell
npx playwright install chromium
```

Run the whole suite from the **workspace root**:

```powershell
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts"
```

Useful variants:

```powershell
# a single spec
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" dashboard

# only the anonymous (login / access-control) project
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=anonymous

# open the HTML report
npx playwright show-report "Pulse version 1.1.2/playwright-report"
```

## Configuration

| Env var | Default | Purpose |
|---------|---------|---------|
| `APP_URL` | `https://test.alt-pulse.com` | target environment |
| `PULSE_EMAIL` | `orgadmintest@alt-pulse.com` | login email |
| `PULSE_PASSWORD` | *(provided by dev team)* | login password |

## Design notes

- A single **`setup`** project logs in through the UI and persists the
  `localStorage` session (`jwt_token` + `pulse-*` scope keys) to `.auth/user.json`;
  the authenticated project reuses it.
- Login and access-control specs run on a separate **`anonymous`** project with no
  stored session (`*.anon.spec.ts`).
- **Safety:** user-provisioning and role-creation flows are *opened and validated
  but never submitted* so the shared TEST environment is never mutated.
- **Known 1.1.2 gaps** (from the release notes) are asserted as expected states,
  not failures: `fdd`, `start-stop`, `smart-cx`, `maintenance`,
  `maintenance-calendar` show an *Integration Pending* banner; AI Insights falls
  back to Building-level data; the Settings area is desktop-only.
