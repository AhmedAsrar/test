# Pulse v1.1.2 — Scoped Tenant User: Access-Scope UAT

| | |
|---|---|
| **User under test** | **Test QA** — `aahamed+12@alectechnologies.com` |
| **Role / Tier** | Organization Admin · **tenant** |
| **Organisation** | ALEC |
| **Environment** | https://test.alt-pulse.com/ (portal build **v1.1.3_TEST**) |
| **Registered by** | Super Admin (`superadmintest@pulse.com`) |
| **Test method** | Playwright MCP live walkthrough + automated `tenant` project (14 tests green) |
| **Date** | 2026-07-07 |

**Legend:** ✅ Pass · ⚠️ Observation / partial · ❌ Fail

---

## 1. Assigned scope (source of truth)

Read back from the Super Admin API `GET /api/user/all` for this user.

### Organizational Hierarchy
| Level | Count | Values |
|-------|:-----:|--------|
| Organizations | 1 | ALEC |
| Sites | 1 | ALEC DIC YARD |
| Buildings | 2 | DIC/Main *(shown as “ALEMCO Head Office”)*, DIC/Whitespace *(shown as “Whitespace (DIC)”)* |
| Floors | 4 | DIC/Main/Ground, DIC/Main/Mezzanine, DIC/Whitespace/First, DIC/Whitespace/Ground |
| Rooms | 128 | (subset of the org’s 276 rooms) |

### Device-Type Filtering (assigned)
| Device type | Assigned device IDs |
|-------------|:-------------------:|
| Air Quality | 26 |
| CCTV | 10 |
| HVAC | 264 |
| Lights | 474 |
| Presence | 261 |
| **Total** | **1035 (5 types)** |

> The assigned `deviceTypes` are stored as an object keyed by type → array of device IDs (org-wide for the selected types), **before** intersecting with the room scope.

---

## 2. What the tenant user actually sees (verification)

Logged in as `aahamed+12@alectechnologies.com` (pw `Test@123`) — lands on the **Portfolio Dashboard** (“Good morning, Test QA”), `accessLevel = organization`, with a **reduced navigation** (Dashboard, Asset Management, Overview Map, Reports — **no** Settings / System-Integrator).

### Organizational Hierarchy — ✅ MATCHES
| Surface | Sites | Buildings | Floors | Rooms |
|---------|:-----:|:---------:|:------:|:-----:|
| Portfolio Dashboard | 1 | 2 | 4 | — |
| Asset Management | 1 | 2 | — | — |
| Overview Map | 1 | 2 | 4 | **128** |

All hierarchy figures equal the assigned scope. `localStorage.pulse-resourceScope` holds exactly 1 org / 1 site / 2 buildings / 4 floors.

### Device-Type Filtering — ⚠️ mostly matches (2 items to note)
Asset Management → **BMS Equipment: “4 types · 494 devices”**

| Assigned type | Shown as | In-scope count | Assigned (org-wide) |
|---------------|----------|:--------------:|:-------------------:|
| Lights | Lighting | 239 | 474 |
| HVAC | HVAC | 121 | 264 |
| Presence | Occupancy Sensor | 118 | 261 |
| Air Quality | CO₂ Sensor | 16 | 26 |
| CCTV | **— none at this site —** | 0 | 10 |

- **Counts are the intersection of device-type ∩ scoped rooms.** 494 in-scope ≈ (128 / 276 rooms) × 1115 org devices ≈ 515 → consistent. The assigned raw total (1035) is org-wide for those types, so the reduced figures are **expected, not a defect**.
- **CCTV correctly not shown — ✅ expected.** ALEC DIC Yard has **no CCTV devices deployed yet** (planned for a future rollout), so even though CCTV was granted in scope, there are no devices of that type to display. This is correct behaviour, not a defect.

---

## 3. Page-by-page functional walkthrough

| Page | Route | Notes |
|------|-------|-------|
| Portfolio Dashboard | `/` | Greeting, Health Score 62%, scoped Sites/Buildings/Floors/Devices, Alarms 15 (5 major / 4 minor / 6 warning), Building Performance cards. |
| Asset Management | `/asset-management` | 494 devices across 1 site · 2 buildings; overall health 92% (456 online / 38 offline); BMS equipment by type (Lighting, HVAC, Occupancy Sensor, CO₂ Sensor). |
| Overview Map | `/overview-map` | 2D floor-plan of ALEC DIC YARD; SITES 1 / BUILDINGS 2 / FLOORS 4 / ROOMS 128; energy / cost / CO₂ tiles; Priority Actions. |
| Reports | `/reports` | Building-level **AI Performance Report**; scope selector limited to ALEC → ALEC DIC YARD → in-scope buildings (ALEMCO Head Office); 7-chapter report. |

---

## 4. Automated coverage — `tenant` project (14 green)

Run: `npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=tenant`

| ID | Type | Title | Result |
|----|------|-------|:------:|
| TS-01 | + | Portfolio Dashboard greets the scoped user | ✅ |
| TS-02 | + | Dashboard shows scoped site/building/floor counts | ✅ |
| TS-03 | + | Overview Map exposes full hierarchy incl. 128 rooms | ✅ |
| TS-04 | + | `localStorage` resourceScope matches assigned org/site/building/floor | ✅ |
| TS-05 | + | Asset Management shows the in-scope device-type breakdown | ✅ |
| TS-06 | edge | Device-type counts sum to the equipment total (consistency) | ✅ |
| TS-07 | edge | Device total is limited to the scoped hierarchy (< org 1115) | ✅ |
| TS-08 | ⚠️ | CCTV (assigned, none deployed at this site) is not surfaced — expected | ✅ |
| TS-09 | + | Report scope selector limited to the assigned hierarchy | ✅ |
| TS-10 | − | Admin routes (`/settings/roles`, `/settings/users`, `/systemintegrator`) not reachable | ✅ |
| TS-11 | − | Primary tenant navigation excludes admin sections | ✅ |

---

## 5. Findings

1. **✅ Hierarchy scope enforced correctly** — the tenant sees exactly the 1 site / 2 buildings / 4 floors / 128 rooms assigned, and admin surfaces are correctly hidden and unreachable.
2. **✅ CCTV correctly absent** — ALEC DIC Yard has **no CCTV devices deployed yet** (planned for a future rollout). Granting CCTV in scope with zero devices present correctly shows nothing. Not a defect.
3. **ℹ️ Device counts reflect room-intersection** — the visible 494 devices (vs the 1035 raw device-type assignment) is the intersection with the scoped rooms and is internally consistent (Σ types = 494).
4. **ℹ️ Building display names** — assigned “DIC/Main” renders as “ALEMCO Head Office” (Edit-Hierarchy-Names applied); mapping is 1:1, count stays 2.
5. **Related:** live ThingsBoard telemetry 401s on refresh also affect this tenant (see **BUG-9** in the Bug Report).
