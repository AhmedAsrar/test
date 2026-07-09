# Pulse v1.1.2 — Overview Map · Manual Test Cases

- **Module:** Overview Map
- **URL:** `https://test.alt-pulse.com/overview-map`
- **Title:** `Pulse | ALEC`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/overview-map-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
> The map is MapLibre GL (2D) / Three.js (3D); marker drill-down is WebGL-driven and validated manually.

---

## 1. Page shell & map controls

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-01 | P | Open `/overview-map` | Title "Pulse \| ALEC"; world map with clustered site markers renders | ✅ |
| OM-02 | P | Observe the hierarchy bar | SITES / BUILDINGS / FLOORS / ROOMS progress tabs + breadcrumb "ALEC" | ✅ |
| OM-03 | P | Observe map controls (bottom-right) | Zoom in, Zoom out, 2D/3D toggle, rotate hint | ✅ |
| OM-04 | P | Click the 2D/3D toggle | Map switches between flat (2D) and tilted (3D); button title flips | ✅ |
| OM-05 | P | Click Zoom in / Zoom out | Map zoom level changes | Manual |
| OM-06 | P | Drag on the map | Map pans / rotates (3D) | Manual |
| OM-07 | P | Observe left consumption cards | Total Energy / Water / Cost / CO₂ with vs-last-month deltas | ✅ |

## 2. Hierarchy drill-down (SITES → BUILDINGS → FLOORS → ROOMS)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-08 | P | Click a **site** marker | Zooms into the site; breadcrumb adds the site; BUILDINGS becomes active | Manual |
| OM-09 | P | Click the **Buildings** hierarchy tab | Map shows the buildings level | ✅ (present) / Manual (nav) |
| OM-10 | P | Click a **building** | 3D building model loads; FLOORS active | Manual |
| OM-11 | P | Click a **floor** | Floor plan with room zones loads; ROOMS active; left rail shows room cards | Manual |
| OM-12 | P | Click a **room** (zone or left card) | Room Analytics panel opens for that room | Manual |
| OM-13 | P | Use the breadcrumb to go back up a level | Returns to the parent level | Manual |
| OM-14 | E | Drill to the deepest level then reload | Map resets to the organization view | Manual |

## 3. Left rail — room cards (floor level)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-15 | P | Observe room cards | Each: name, OCCUPIED/vacant badge, Temperature, Humidity, CO₂ (with min/max), alarms | Manual |
| OM-16 | P | Click a room card | Opens that room's analytics / highlights it on the map | Manual |
| OM-17 | P | Room card with a breached metric (e.g. CO₂ 2093 ppm) | Metric shown in red/alert styling | Manual |

## 4. Room Performance & Room Analytics panels

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-18 | P | Open Room Performance | Ranking table (Room, Temp, Humidity, CO₂, Status, Alarms) for rooms on the floor | Manual |
| OM-19 | P | Open Room Analytics → **Live** | Temperature / Humidity / Occupancy / Illuminance tiles + equipment list | Manual |
| OM-20 | P | Room Analytics → **Historical** | Comfort / Occupancy & Light / Space sub-tabs, charts + date range | Manual |
| OM-21 | P | Historical → **Comfort** sub-tab | Avg Temperature/Humidity + "Room Temperature Regulation" (Too Hot/Comfortable/Too Cold) | Manual |
| OM-22 | P | Room Analytics → **Analytics** | Today/This Week/This Month + Daily IEQ + AI content | Manual |
| OM-23 | P | Switch Comfort regulation filter (Too Hot/Comfortable/Too Cold) | Chart updates / "No Data Available" where none | Manual |

## 5. Equipment bar → device panel

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-24 | P | Observe the equipment bar | AC Meter / HVAC / Lighting / Occupancy Sensor / CO₂ Sensor / Access Control with device counts | ✅ |
| OM-25 | P | Click **AC Meter** | Device panel opens (title "Pulse \| <Device>"); device-id carousel + search | ✅ |
| OM-26 | P | AC Meter **Live** | Active Power / Total Energy / Current / Voltage / Power Factor / Frequency + Phase A/B/C + Load Balance | ✅ |
| OM-27 | P | AC Meter **Historical** | Avg Power/Voltage/Current/PF + Active Power, Phase Currents, Phase Voltages charts + date range | ✅ |
| OM-28 | P | AC Meter **Analytics** | Today/This Week/This Month + Total Energy + Hourly Energy + Peak Load | ✅ |
| OM-29 | P | Click a different device in the carousel | Panel updates to the selected device | Manual |
| OM-30 | P | Search a device in the panel | Carousel/list filters | Manual |
| OM-31 | P | Click **HVAC** device (room) | HVAC panel: system diagram, Speed/Mode controls (**Control Restricted**) | Manual |
| OM-32 | P | Click **Lighting** device | Lighting Live (State ON, Brightness lx, Runtime h) + Historical/Analytics | Manual |
| OM-33 | P | Click **Occupancy Sensor** device | Occupied/Vacant status + Presence Detection history + AI anomalies | Manual |

## 6. Panel window controls (minimize / maximize / close)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-34 | P | Click the **Fullscreen** (maximize) icon on a device panel | Panel expands to a large centered modal | ✅ |
| OM-35 | P | In fullscreen, click **exit fullscreen** | Panel returns to the docked size | Manual |
| OM-36 | P | Click the **Close (✕)** icon | Panel closes; returns to the map (title "Pulse \| ALEC") | ✅ |
| OM-37 | E | Open a panel, press `Esc` | Panel closes | Manual |
| OM-38 | E | Open a panel, then open another equipment type | Panel content swaps without stacking | Manual |

## 7. Right telemetry rail

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-39 | P | Observe **Weather** | Temperature, condition (Clear Sky), min/max, humidity, city (Dubai) | ✅ |
| OM-40 | P | Observe **IEQ Score** gauge | Score % + vs-yesterday delta + last-updated | ✅ |
| OM-41 | P | Observe **Active Alarms** | Total + Critical/Major/Minor/Warning breakdown | ✅ |
| OM-42 | P | Observe **Compliance** | Temperature / Humidity / CO₂ compliance % bars | ✅ |
| OM-43 | P | Observe **AI Insights** | Avg AI Score + action cards + "View More (N remaining)" | ✅ |
| OM-44 | P | Click "View More" on AI Insights | Expands the remaining AI recommendations | ✅ (button present) |

## 8. Alarms widget (Active Alarms)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| OM-45 | P | Click the **Active Alarms** card (right rail) | Alarms panel opens with a "Search alarms…" box | ✅ |
| OM-46 | P | Observe severity filters | Critical / Major / Minor / Warning chips with counts | ✅ |
| OM-47 | P | Observe category filters | All(N), HVAC, AC Meter, Temperature & Humidity, CCTV, BACnet, Water Meter, Generator, Lighting, CO₂, Occupancy, Fire Alarm, Access Control, AQI, Unassigned | Manual |
| OM-48 | P | Click a category filter (e.g. HVAC) | List filters to that equipment's alarms | Manual |
| OM-49 | P | Type in "Search alarms…" | List filters to matching alarms ("Showing N") | ✅ |
| OM-50 | N | Search a non-existent alarm | Empty / "Showing 0" state | Manual |
| OM-51 | P | Click an alarm row title | Opens **Alarm Details** dialog (Originator, Severity, Start Time, comment box, Acknowledge, Clear) | ✅ |
| OM-52 | P | Click the detail **Close (✕)** | Dialog closes, returns to the alarm list | ✅ |
| OM-53 | P | Click **Acknowledge** → confirm | Toast "Acknowledged"; row action changes Acknowledge → "View Details"; Clear remains; status stays ACTIVE (acknowledged) | Manual* |
| OM-54 | P | Click **Clear** on an alarm | Alarm removed from the active list; the "All" count decrements | Manual* |
| OM-55 | P | Add a comment then Acknowledge | Comment saved with the acknowledgement | Manual* |
| OM-56 | P | Assign an alarm (Unassigned button) | Assignment / user picker opens | Manual |
| OM-57 | E | Observe the live count | Active alarm count fluctuates in real time (72 ↔ 73 observed) | Manual |

\* Acknowledge / Clear **mutate shared TEST data** — verified manually, not automated.

## Findings (Overview Map)

1. **Map markers & controls sit under a pointer-events overlay** — the info cards overlay can intercept clicks on markers/zoom/toggle; interactions still work but may require clicking a non-overlapped area (worth reviewing z-index/pointer-events).
2. **Remote control restricted** — room HVAC Speed/Mode is view-only ("Control Restricted"), consistent with other modules.
3. Device-panel deep links change the document title to the device name (e.g. "Pulse | Block 5 - GF").
4. Console warnings/errors are emitted during map init (WebGL/telemetry) — monitor for regressions.
5. Some metrics show "--" / "No Data Available" where telemetry is unavailable (expected per release notes).
6. **Alarm actions verified live:** Acknowledge → "Acknowledged" toast + row switches to "View Details" (stays active); Clear → removes the alarm from the active list and decrements the count. The list row **Acknowledge** opens the Alarm Details dialog to confirm (with an optional comment); **Clear** applies immediately.
