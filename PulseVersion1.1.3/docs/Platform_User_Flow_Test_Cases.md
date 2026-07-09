# Pulse v1.1.2 — Platform-tier User Flow: Functional Test Cases

| | |
|---|---|
| **User** | **QA Test** — `aahamed+10@alectechnologies.com` / `Test@123` |
| **Role / Tier** | **QA Platform Tester** · **platform** |
| **Organisation** | none assigned |
| **Resource scope** | **empty** (`organizations[] sites[] buildings[] floors[] rooms[] deviceTypes{}`) — expected & correct for a platform role |
| **Design rule** | Platform-tier roles are Pulse-internal and have **GLOBAL access to every organisation, hierarchy and device**. No resource scope is assigned; access is granted by tier, not by scope. |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **Automation** | `tests/platform-user.platform.spec.ts` (project `platform`) |
| **Date** | 2026-07-07 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · ❌ Fail (defect) · 🐞 known bug (BUG-10)

---

## 1. Assigned access (source of truth)

Read back from `GET /api/user/all` (Super Admin):

| Attribute | Value |
|-----------|-------|
| Tier | platform |
| Role | QA Platform Tester (full module permissions — every module + all dashboards, view/add/edit/delete/download/remoteControl) |
| Organisation | none |
| Resource scope | empty (org/site/building/floor/room + deviceTypes all empty) |

**Expected effect:** because the role is platform-tier, the user should see **all** organisations and their full hierarchy + devices (e.g. onboarded **ALEC** — 7 sites / 15 buildings / 1115 devices) with **no** scope restriction.

---

## 2. Observed behaviour (verification)

Logged in as `aahamed+10@alectechnologies.com` (`Test@123`):

| Surface | Expected (global access) | Actual | Result |
|---------|--------------------------|--------|:------:|
| Portfolio Dashboard (`/`) | All org data (health, KPIs, buildings) | **"No Organization Access — You don't have any access for the organization. Please contact your admin."** | 🐞 BUG-10 |
| Asset Management (`/asset-management`) | All devices across all sites | **"0 devices across 0 sites · 0 buildings" / "No equipment data"** | 🐞 BUG-10 |
| Overview Map (`/overview-map`) | All sites/buildings/floors/rooms | **SITES 0 · BUILDINGS 0 · FLOORS 0 · ROOMS 0**, tiles `--`, title "Pulse \| undefined" | 🐞 BUG-10 |
| AI Reports (`/reports`) | Report for an accessible scope | Stuck on **"Loading…"** | 🐞 BUG-10 |
| Navigation | Full tenant nav | Stripped to `/` only | 🐞 BUG-10 |

**Root cause (evidence):** the backend **does** grant access — with this user's token, `GET /api/hierarchy/full-tree/data` returns **200 with the full ALEC tree (~346 KB)**. The **UI** gates on `resourceScope` / `pulse-organizationId` being non-empty and shows "No Organization Access" when they're empty, instead of treating a platform-tier user as having global access. Tracked as **BUG-10** (High).

---

## 3. Test cases

| ID | Type | Title | Expected | A/M | Result |
|----|:----:|-------|----------|:---:|:------:|
| PU-A1 | + | Valid login | Session established; leaves `/login` | A | ✅ |
| PU-A2 | − | Wrong password | Rejected; stays on `/login`; no token | A | ✅ |
| PU-B1 | + | Backend global access | `GET /api/hierarchy/full-tree/data` → 200 containing ALEC | A | ✅ |
| PU-B2 | ◆ | Empty scope is expected | `pulse-resourceScope` has 0 organisations (correct for platform) | A | ✅ |
| PU-C1 | + | Dashboard shows org data | Health score / greeting render (NOT "No Organization Access") | A* | 🐞 BUG-10 |
| PU-C2 | + | Asset Management shows devices | `> 0` devices for a platform user | A* | 🐞 BUG-10 |
| PU-C3 | + | Overview Map shows sites | `> 0` sites for a platform user | A* | 🐞 BUG-10 |
| PU-D1 | ◆ | Reproduce block (Dashboard) | "No Organization Access" message is shown | A | ✅ (repro) |
| PU-D2 | ◆ | Reproduce empty inventory | Asset Management shows 0 devices / no equipment | A | ✅ (repro) |
| PU-R1 | M | Reports empty/loading | Reports should render (currently "Loading…") | M | 🐞 BUG-10 |
| PU-N1 | M | Access an org's building directly | Platform user can open any building/device detail | M | 🐞 BUG-10 |

`*` PU-C1..C3 are automated with Playwright `test.fail()` — they assert the **correct** expected behaviour, so they stay green while BUG-10 is open and will **flag the moment the bug is fixed** (the tests will "unexpectedly pass").

---

## 4. Findings

1. **🐞 BUG-10 (High) — Platform user blocked from all data.** A platform-tier user (QA Platform Tester) with global-access rights is shown "No Organization Access" and empty/zero pages, even though the backend returns the full hierarchy. The UI must treat a platform-tier user's empty `resourceScope` as **all access** (hydrate an org/hierarchy context) rather than "no access".
2. **✅ Empty resource scope is correct** for a platform role — no per-resource scope should be assigned; access must be derived from tier/permissions.
3. **✅ Authentication works** — valid login succeeds; invalid password is rejected.
4. **ℹ️ Backend is correct** — the defect is entirely client-side (UI gating), which should make the fix low-risk.

---

## 5. How to run

```
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=platform
```
Runs the platform auth setup + suite (10 tests). PU-C1..C3 are expected-failures tracking BUG-10.
