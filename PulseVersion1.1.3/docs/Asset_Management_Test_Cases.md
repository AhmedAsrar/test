# Pulse v1.1.2 — Asset Management · Manual Test Cases

- **Module:** Asset Management
- **Base URL:** `https://test.alt-pulse.com/asset-management`
- **Title:** `Pulse | ALEC` · **Heading:** `Asset Management`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/asset-management-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

Page hierarchy (all under `/asset-management`):
`overview` → `?type=<EQUIPMENT>` (device list) → `?type=<EQUIPMENT>&device=<id>` (device detail)

---

## 1. Organization overview

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AM-01 | P | Open `/asset-management` | Title "Pulse \| ALEC", heading "Asset Management", scope badge **ORGANIZATION**, "Live" indicator | ✅ |
| AM-02 | P | Read the summary bar | "N devices across X sites · Y buildings" + Sites/Buildings/Devices counts + alarm summary | ✅ |
| AM-03 | P | Observe Overall Health card | Availability % + "N online of M total" | ✅ |
| AM-04 | P | Observe BMS Equipment treemap | Blocks colored by health (Lighting/HVAC/Occupancy…), TOTAL / ONLINE / OFFLINE / HEALTH footer | ✅ |
| AM-05 | P | Observe Security Equipment treemap | Access Control / CCTV blocks colored by health | ✅ |
| AM-06 | P | Observe BMS equipment cards | Each card: icon, name, N devices, health %, online/offline, alarm counts, `arrow_forward` | ✅ |
| AM-07 | P | Observe Security & Safety cards | Access Control, CCTV Camera cards render | ✅ |
| AM-08 | P | Observe Buildings carousel | Building cards with image + score; Prev/Next arrows + dots | ✅ |
| AM-09 | P | Observe the site map | Map with clustered site markers showing device counts | Manual |
| AM-10 | E | Reload the page | Stays authenticated, ORGANIZATION scope re-renders | ✅ (edge spec) |

## 2. Scope selector (Sites / Buildings)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AM-11 | P | Click the top-right scope selector ("ALEC ▾") | Dropdown opens with **Sites** / **Buildings** tabs, "Search sites…" box and a list | ✅ |
| AM-12 | P | Select a site (e.g. "ALEC DIC YARD") | Scope changes to **SITE**; breadcrumb, health %, Buildings/Devices counts update (DIC YARD → 2 buildings, 512 devices) | ✅ |
| AM-13 | P | Switch to the **Buildings** tab and pick a building | Scope changes to **BUILDING**; Floors/Rooms/Devices counts shown | Manual |
| AM-14 | P | Click a building card in the carousel | Page scopes to that building (breadcrumb updates) | Manual |
| AM-15 | P | Type in the selector search box | List filters to matching sites/buildings | Manual |
| AM-16 | E | Select a building with no devices (e.g. "Site Office - Block A") | Shows 0% health / minimal counts without error | Manual |

## 3. Equipment device list (`?type=<EQUIPMENT>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AM-17 | P | Click an equipment card (e.g. HVAC) | Navigates to `?type=HVAC`, title "Pulse \| HVAC", header shows Total/Online/Offline + health % | ✅ |
| AM-18 | P | Switch to **Table** view | Columns: Status, Device Name, Site, Building, Floor, Type | ✅ |
| AM-19 | P | Observe pagination | "Per page:" selector + "1–10 of N" + page navigation | ✅ |
| AM-20 | P | Switch to **Grid** view | Devices grouped as "Needs Attention (n)" / "Healthy (m)" | ✅ |
| AM-21 | P | Search a device name (e.g. "Collab") | List filters; counter updates ("5 of 264 devices") | ✅ |
| AM-22 | N | Search a non-existent string | "0 of N devices" / empty state, no crash | ✅ |
| AM-23 | P | Change "Per page" value | Row count per page updates | Manual |
| AM-24 | P | Navigate to page 2 | Next set of devices loads; "11–20 of N" | Manual |
| AM-25 | P | Sort by a column | Rows reorder by that column | Manual |
| AM-26 | P | Click the back (`←`) button | Returns to the organization overview | ✅ (via detail) |
| AM-27 | E | Reload on `?type=HVAC` | Equipment scope preserved | ✅ |
| AM-28 | N | Open `?type=INVALID` | Empty list / graceful handling, no crash | ✅ |

## 4. Device detail (`?type=<EQUIPMENT>&device=<id>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AM-29 | P | Click a device row | Opens `?type=…&device=<id>`, title "Pulse \| <Device>", **Live** tab default | ✅ |
| AM-30 | P | Live tab (HVAC) | System diagram (Room→Coil→Fan→Supply), Ambient/Target, runtime, ΔT, dew point, active-alarm banner | Manual |
| AM-31 | P | HVAC Speed / Mode controls | Off/Low/Med/High + Auto/Manual shown but **Control Restricted / View Only** for Org Admin | ✅ |
| AM-32 | N | Attempt to change Speed/Mode | Control is disabled (remote control not permitted) — no state change | Manual |
| AM-33 | P | Historical tab | Charts (Ambient Temp, Target vs Ambient, Fan Speed & Mode, Cooling Energy) + date-range picker | ✅ |
| AM-34 | P | Open the date-range picker | Calendar opens; selecting a range updates the charts | Manual |
| AM-35 | P | Analytics tab | Today / This Week / This Month toggles, "Hourly Average" chart, "AI Anomaly Report" | ✅ |
| AM-36 | P | Analytics range toggle | Switching Today/This Week/This Month updates the analytics | Manual |
| AM-37 | P | Occupancy Sensor device Live | Big "Occupied / Vacant" status + last-updated time | Manual |
| AM-38 | P | Occupancy Sensor Historical | "Presence Detection" timeline chart | Manual |
| AM-39 | P | Click the back (`←`) button | Returns to the device list (`?type=…`) | ✅ |
| AM-40 | E | Reload on a device detail URL | Device detail re-loads with the same device | Manual |

## 5. RBAC / scope observations

| ID | Type | Expected result | Auto |
|----|------|-----------------|:---:|
| AM-41 | P | Org Admin sees all sites, buildings and devices across the portfolio | ✅ (overview counts) |
| AM-42 | N | Remote control (HVAC Speed/Mode) is restricted even for Org Admin (matches "REMOTE CONTROL DISABLED" on roles) | ✅ (AM-31) |
| AM-43 | P | Selecting a site/building scopes every card and count to that entity | ✅ (AM-12) |

## Findings (Asset Management)

1. **Remote control disabled** — HVAC Speed/Mode controls render but are view-only ("Control Restricted") for the Org Admin, consistent with the Roles page.
2. **AI Anomaly Report** on device Analytics shows "Report not generated yet" (data/generation not yet wired for all devices).
3. Some KPIs/metrics show "--" where the source telemetry is unavailable (expected per release notes).
4. Device-detail deep links use base64 device ids in the `device=` query param (shareable/bookmarkable).
5. **Slow initial load** — the organization overview fetches the full fleet inventory before the equipment cards/treemaps render ("Scanning asset fleet…"), which can take >15s in a cold session (consistent with the "page-speed not yet optimised" known issue).
