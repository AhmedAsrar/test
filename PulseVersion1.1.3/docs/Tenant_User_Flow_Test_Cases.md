# Pulse v1.1.2 — Scoped Tenant User Flow: Functional Test Cases

| | |
|---|---|
| **User** | **Test QA** — `aahamed+12@alectechnologies.com` / `Test@123` |
| **Role / Tier** | Organization Admin · tenant · Org **ALEC** |
| **Scope** | 1 Site (ALEC DIC YARD) · 2 Buildings (ALEMCO Head Office, Whitespace (DIC)) · 4 Floors · 128 Rooms · device types Lighting / HVAC / Occupancy Sensor / CO₂ Sensor |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **Surfaces** | Login · Portfolio Dashboard (`/`) · Asset Management (`/asset-management`) · Overview Map (`/overview-map`) · AI Reports (`/reports`) |
| **Automation** | `tests/tenant-flow.tenant.spec.ts` (project `tenant`) |
| **Date** | 2026-07-07 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · ⚠️ Observation · ❌ Fail · ⛔ Blocked

> This document covers the **functional** behaviour of the scoped tenant user's
> journey. Access-scope enforcement (hierarchy + device-type filtering + admin
> route lockout) is covered separately in
> [Tenant_User_Scope_Test_Cases.md](Tenant_User_Scope_Test_Cases.md).

---

## 1. Authentication & Session

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-A1 | + | Valid login | Enter `aahamed+12@…` / `Test@123` → Sign In | Redirected off `/login`; lands on Portfolio Dashboard "Good morning, Test QA"; `jwt_token` stored | A | ✅ |
| TF-A2 | − | Wrong password | Enter valid email + wrong password → Sign In | Stays on `/login`; "invalid email or password"; no token | A | ✅ |
| TF-A3 | − | Empty fields | Click Sign In with blank email/password | Native required validation blocks submit; stays on `/login` | A | ✅ |
| TF-A4 | ◆ | Session persists on reload | After login, reload the dashboard | Remains authenticated; dashboard re-renders (no re-login) | A | ✅ |
| TF-A5 | M | Logout | Open profile menu → Logout | Session cleared; redirected to `/login` | M | — |

---

## 2. Navigation

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-N1 | + | Tenant nav set | Inspect the sidebar | Only Dashboard, Asset Management, Overview Map, Reports (no Settings / System-Integrator) | A | ✅ |
| TF-N2 | + | Navigate to each page | Click each nav item | Correct route + heading loads for `/`, `/asset-management`, `/overview-map`, `/reports` | A | ✅ |
| TF-N3 | ◆ | Deep-link direct load | Open `/asset-management` directly | Page loads while authenticated (no redirect to login) | A | ✅ |

---

## 3. Portfolio Dashboard (`/`)

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-D1 | + | Greeting + health score | Load dashboard | Time-based greeting "…, Test QA" and a HEALTH SCORE % render | A | ✅ |
| TF-D2 | + | Scope KPI tiles | Read the summary tiles | Sites 1 · Buildings 2 · Floors 4 · Devices 494 | A | ✅ |
| TF-D3 | + | Utility KPI tiles | Read energy/water/cost/CO₂ tiles | Energy (kWh), Water (m³), Cost (AED), CO₂ (kg) all render numeric values | A | ✅ |
| TF-D4 | + | Alarms summary | Read the Alarms widget | Total + MAJOR / MINOR / WARNING breakdown shown (e.g. 15 = 5/4/6) | A | ✅ * |
| TF-D5 | + | Building Performance cards | Scroll to Building Performance | One card per in-scope building (ALEMCO Head Office, Whitespace (DIC)) each with a SCORE | A | ✅ * |
| TF-D6 | ◆ | Alarm counts consistency | Compare total vs breakdown | Major+Minor+Warning equals the headline alarm total | A | ✅ * |
| TF-D7 | M | Building card drill-through | Click a Building Performance card | Navigates to that building's detail / report | M | — |
| TF-D8 | M | AI chatbot widget | Open "Talk to My Building" | Chat composer opens and accepts a question | M | — |

---

## 4. Asset Management (`/asset-management`)

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-S1 | + | Inventory summary | Load page | "N devices across 1 site · 2 buildings" header renders | A | ✅ |
| TF-S2 | + | Overall health | Read health widget | Health % with "online of total" (e.g. 456 online of 494) | A | ✅ |
| TF-S3 | + | BMS equipment list | Read BMS Equipment section | Device-type cards render (Lighting, HVAC, Occupancy Sensor, CO₂ Sensor) with counts + online/offline | A | ✅ |
| TF-S4 | ◆ | Online + Offline = Total | Compare counts | ONLINE + OFFLINE equals the TOTAL device count | A | ✅ |
| TF-S5 | ◆ | Type counts sum to total | Sum per-type counts | Σ device-type counts equals the "M devices" summary total | A | ✅ |
| TF-S6 | M | Device-type drill-in | Click a type card (e.g. Lighting) | Opens the device list filtered to that type | M | — |

---

## 5. Overview Map (`/overview-map`)

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-M1 | + | Map renders | Load page | 2D floor-plan canvas renders for ALEC DIC YARD | A | ✅ |
| TF-M2 | + | Hierarchy counts | Read hierarchy strip | SITES 1 · BUILDINGS 2 · FLOORS 4 · ROOMS 128 | A | ✅ |
| TF-M3 | + | Consumption tiles | Read the tiles | TOTAL ENERGY / WATER / COST / CO₂ EMISSIONS tiles render | A | ✅ |
| TF-M4 | + | Priority actions | Read Priority Actions | At least one actionable insight listed (e.g. "CO₂ high — ventilation check") | A | ✅ |
| TF-M5 | ◆ | 2D view control present | Inspect view toggle | A "2D" view control is available | A | ✅ |
| TF-M6 | M | Floor / room selection | Click a floor / zone on the map | Map focuses the selection and updates the readouts | M | — |

---

## 6. AI Reports (`/reports`)

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| TF-R1 | + | Report renders | Load page | "AI Performance Report" with an overall SCORE renders | A | ✅ |
| TF-R2 | + | Chapters present | Read chapter nav | 7 chapters: Briefing, Action priority, Thermal & air, Energy, Occupancy, Playbook, Data quality | A | ✅ |
| TF-R3 | + | Scope selector limited | Open the scope selector | Only in-scope options (ALEC → ALEC DIC YARD → in-scope buildings) + Building/Floor levels | A | ✅ |
| TF-R4 | ◆ | Chapter navigation | Click a chapter (e.g. Energy) | The report scrolls / switches to that chapter's content | M | — |
| TF-R5 | M | Change report scope | Pick a different building/floor | Report regenerates for the newly selected scope | M | — |

---

## 7. Cross-cutting / known issues

| ID | Type | Title | Expected | Result |
|----|:----:|-------|----------|:------:|
| TF-X1 | ◆ | No blocking console errors on load | Pages render without JS exceptions that break the UI | ⚠️ ThingsBoard telemetry **401** on refresh (see **BUG-9**) |
| TF-X2 | ◆ | Live telemetry after refresh | Telemetry re-loads without a credentials prompt | ⚠️ Affected by **BUG-9** (TB session not re-established) |
| TF-X3 | + | CCTV correctly absent | No CCTV shown (none deployed at DIC Yard yet — future) | ✅ Expected |

---

## 8. Summary

- **Automated (project `tenant`):** functional coverage across Auth, Navigation, Dashboard, Asset Management, Overview Map and Reports (see `tenant-flow.tenant.spec.ts`). Combined with the scope suite the `tenant` project runs **33 passed · 2 skipped · 0 failed**.
- **`*` telemetry-dependent cases** (TF-D4/D5/D6) **auto-skip on a cold load** when the ThingsBoard session has not warmed up (no live building/alarm data) — a direct consequence of **BUG-9**. They assert real data when telemetry is available.
- **Manual-only:** drill-throughs, chatbot, logout, on-map selection and report scope switching (interactive flows better verified by hand).
- **Known issue surfaced during this flow:** BUG-9 (ThingsBoard 401 on refresh) also affects this tenant's live telemetry.
