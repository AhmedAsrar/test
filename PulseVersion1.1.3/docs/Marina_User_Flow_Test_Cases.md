# Pulse v1.1.2 — Scoped Marina User Flow: Test Cases

| | |
|---|---|
| **User** | **QA Retest** — `aahamed+11@alectechnologies.com` / `Test@123` |
| **Role / Tier** | Facility Manager · **platform** (carries a resource scope) |
| **Organisation** | ALEC |
| **Scope** | 1 Site (**MARINA PLAZA**) · 1 Building (Marina Plaza) · 4 Floors (AES, Level 26, 28, 36) · 141 Rooms |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **Surfaces** | Login · Portfolio Dashboard (`/`) · Asset Management (`/asset-management`) · Overview Map (`/overview-map`) · AI Reports (`/reports`) |
| **Automation** | `tests/marina-scope.marina.spec.ts` (project `marina`) |
| **Date** | 2026-07-07 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · ⚠️ Observation · ❌ Fail

---

## 1. Assigned access (source of truth — `GET /api/user/all`)

### Organizational Hierarchy
| Level | Count | Values |
|-------|:-----:|--------|
| Organizations | 1 | ALEC |
| Sites | 1 | MARINA PLAZA |
| Buildings | 1 | Marina/Marina Plaza |
| Floors | 4 | AES, Level 26, Level 28, Level 36 |
| Rooms | 141 | — |

### Device-Type Filtering (assigned, 14 types / 1115 raw)
ACREL AC Meters 34 · Air Quality 26 · AJI Genset 4 · Bove Water Meter 9 · CCTV 10 · EM320-LoRa 13 · Fire 1 · HVAC 264 · HVAC/FAHU 0 · Lights 474 · Loxone ACS 14 · Milesight AQI 1 · Other 4 · Presence 261.

> The assigned `deviceTypes` are org-wide for the selected types (raw 1115); the app shows the **intersection with the scoped rooms** (see below).

---

## 2. What the user actually sees (verification)

Logged in as `aahamed+11@alectechnologies.com` — lands on the **Portfolio Dashboard** ("Good morning, QA Retest"), full tenant nav.

> **Key point:** this is a **platform-tier user that *carries* a resource scope**, so it correctly sees the **scoped Marina Plaza** data. (Contrast a platform user with an *empty* scope, which is wrongly blocked — **BUG-10**.)

### Organizational Hierarchy — ✅ MATCHES
| Surface | Sites | Buildings | Floors | Rooms |
|---------|:-----:|:---------:|:------:|:-----:|
| Portfolio Dashboard | 1 | 1 | 4 | — |
| Asset Management | 1 | 1 | — | — |
| Overview Map | 1 | 1 | 4 | **141** |

### Device-Type Filtering — ✅ scoped (552 in-scope devices)
Asset Management surfaces two categories:

**BMS Equipment — 6 types · 544 devices**
| Shown | In-scope count | Assigned source |
|-------|:--------------:|-----------------|
| Lighting | 235 | Lights |
| Occupancy Sensor | 143 | Presence |
| HVAC | 143 | HVAC |
| CO₂ Sensor | 10 | Air Quality |
| Water Meter | 2 | Bove Water Meter |
| AC Meter | 11 | ACREL AC Meters |

**Security Equipment — 1 type · 8 devices**
| Shown | In-scope count | Assigned source |
|-------|:--------------:|-----------------|
| Access Control | 8 | Loxone ACS |

**Total = 544 + 8 = 552 devices** ✅ (matches the dashboard "Devices 552").

- Assigned types with **no in-scope devices** (AJI Genset, CCTV, EM320-LoRa, Fire, HVAC/FAHU=0, Milesight AQI, Other) are correctly **not surfaced** — no such devices exist in the 141 scoped rooms.

---

## 3. Page-by-page functional walkthrough

| Page | Route | Notes |
|------|-------|-------|
| Portfolio Dashboard | `/` | Greeting, Health 74%, Sites 1 / Buildings 1 / Floors 4 / Devices 552, Alarms 15 (6/2/7), Building Performance → **Marina Plaza 74/100** (Thermal 89% / Space 82% / Energy 52%). |
| Asset Management | `/asset-management` | 552 devices across 1 site · 1 building; overall health 42% (233 online / 311 offline); BMS (6 types) + Security (Access Control). |
| Overview Map | `/overview-map` | 2D floor-plan of MARINA PLAZA; SITES 1 / BUILDINGS 1 / FLOORS 4 / ROOMS 141; energy / cost / CO₂ tiles. |
| Reports | `/reports` | AI Performance Report; scope selector limited to ALEC → MARINA PLAZA. |

---

## 4. Test cases

| ID | Type | Title | Expected | A/M | Result |
|----|:----:|-------|----------|:---:|:------:|
| MS-A1 | + | Valid login | Lands on Portfolio Dashboard "…, QA Retest"; token stored | A | ✅ |
| MS-A2 | − | Wrong password | Rejected; stays on `/login`; no token | A | ✅ |
| MS-01 | + | Dashboard greets the scoped user | Greeting for QA Retest | A | ✅ |
| MS-02 | + | Dashboard scope counts | Sites 1 · Buildings 1 · Floors 4 | A | ✅ |
| MS-03 | + | Overview Map hierarchy incl. rooms | Sites 1 · Buildings 1 · Floors 4 · Rooms 141 | A | ✅ |
| MS-04 | + | `resourceScope` matches assignment | 1 org / 1 site / 1 building / 4 floors | A | ✅ |
| MS-05 | + | Asset device total | 552 devices across 1 site · 1 building | A | ✅ |
| MS-06 | + | In-scope device types listed | Lighting, HVAC, Occupancy Sensor, Water Meter, AC Meter, Access Control | A | ✅ |
| MS-07 | ◆ | Category totals reconcile | BMS + Security totals sum to 552 | A | ✅ |
| MS-08 | + | Building Performance | Marina Plaza card shown | A* | ✅ / skip if telemetry cold (BUG-9) |
| MS-09 | + | Reports scope selector | Limited to ALEC → MARINA PLAZA | A | ✅ |
| MS-10 | + | Overview Map 2D render | Floor-plan canvas renders | A | ✅ |
| MS-11 | − | Admin routes blocked | `/settings/roles`, `/settings/users`, `/systemintegrator` not reachable | A | ✅ |
| MS-12 | − | Nav excludes admin | No settings / system-integrator links | A | ✅ |
| MS-13 | M | Change report scope to a floor | Report regenerates for the selected floor | M | — |
| MS-14 | M | Access Control / security drill-in | Security equipment detail opens | M | — |

`*` MS-08 auto-skips when the ThingsBoard telemetry session is cold (BUG-9).

---

## 5. Findings

1. **✅ Hierarchy scope enforced** — the user sees exactly the assigned Marina Plaza scope (1 site / 1 building / 4 floors / 141 rooms) everywhere; admin surfaces are hidden and unreachable.
2. **✅ Device-type filtering correct** — 7 in-scope types across BMS + Security reconcile to 552 devices; assigned types with no devices in the scoped rooms are correctly omitted.
3. **✅ Platform-tier *with* a scope behaves correctly** — unlike the empty-scope platform user (BUG-10), a platform user that carries a resource scope is correctly scoped to it, confirming the BUG-10 root cause is the empty-scope gate.
4. **ℹ️ Related:** live ThingsBoard telemetry 401 on refresh (**BUG-9**) also affects this user's live values.

---

## 6. How to run

```
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=marina
```
Runs the Marina auth setup + suite (17 cases; MS-08 conditional on telemetry).
