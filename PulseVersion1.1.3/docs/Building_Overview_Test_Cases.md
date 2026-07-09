# Pulse v1.1.2 — Building Overview / Visualization · Manual Test Cases

- **Module:** Building Overview (sidebar "Portfolio Analytics")
- **URL:** `https://test.alt-pulse.com/building-overview`
- **Title:** `Pulse | Building Overview` · **Heading:** `ALEC`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/building-overview-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
> Hierarchy: Organization → **Site** → **Building** → **Floor** → **Room** → **Device**
> (all levels below Organization live under the hash route `/site/#/<…>`).

---

## 1. Organization portfolio page

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-01 | P | Open `/building-overview` | Title "Pulse \| Building Overview", ALEC **ORGANIZATION**, "Building overview and monitoring" | ✅ |
| BO-02 | P | Read the summary bar | Buildings 15 · Rooms 276 · Devices 1114 + Alarms (Critical/Major/Minor) | ✅ |
| BO-03 | P | Observe the buildings grid | Cards with image, name, % Occupied, equipment tags (HVAC/Lighting/…), Temperature/Humidity/CO₂ (min/max), alarm counts | ✅ |
| BO-04 | P | Click **Table** view | Table with Name, Temperature, Humidity, CO₂, Alarms columns + pagination ("Per page", "1–10 of 15") | ✅ |
| BO-05 | P | Click **Grid** view | Returns to the card grid | ✅ |
| BO-06 | P | Type in **Search buildings…** | List filters to matches; counter updates ("1 of 15 buildings") | ✅ |
| BO-07 | N | Search a non-existent building | "0 of 15 buildings" / empty state | ✅ |
| BO-08 | P | Open the **Sort** dropdown | Options: Name, Alarms | ✅ |
| BO-09 | P | Toggle the sort direction (⇅) | Order reverses | Manual |
| BO-10 | P | Open the **status filter** ("All") | Options: All, Critical, Needs Attention, Good | ✅ |
| BO-11 | P | Select **Critical** | Only critical buildings remain ("2 of 15 buildings") | ✅ |
| BO-12 | P | Select **Needs Attention** | Only needs-attention buildings remain | Manual |
| BO-13 | P | Select **Good** | Only healthy buildings remain | Manual |
| BO-14 | P | Select **All** | Full list restored ("15 of 15") | ✅ |
| BO-15 | E | Reload the page | Stays on the ORGANIZATION overview | ✅ |
| BO-16 | P | Footer | Shows `v1.1.2_TEST` | ✅ |

## 2. Scope selector (top-right "ALEC ▾")

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-17 | P | Click the top-right "ALEC" selector | Dropdown opens with **Sites** / **Buildings** tabs + "Search sites…" + list | ✅ |
| BO-18 | P | Select a **site** (e.g. ALEC DIC YARD) | Navigates to `/site/#/<id>`, title "Pulse \| ALEC DIC YARD", **SITE** scope | ✅ |
| BO-19 | P | Switch to the **Buildings** tab and pick a building | Opens that building directly | Manual |
| BO-20 | P | Search within the selector | List filters | Manual |

## 3. Site page (`/site/#/<siteId>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-21 | P | Observe the site header | Breadcrumb ALEC › <Site>, **SITE** badge, Live indicator, Buildings/Floors/Rooms counts | ✅ |
| BO-22 | P | **Live** view | Site IEQ Score gauge, Total Energy/Water/Cost/CO₂, buildings list (score-sortable) | ✅ |
| BO-23 | P | **Historical** view | 01 Summary … 06 Water tabs, Performance Scorecard, Active Alarms, AI Recommended Actions, date range | Manual |
| BO-24 | P | **Analytics** view | Today/This Week/This Month + analytics tabs + AI content | Manual |
| BO-25 | P | Click a building card | Drills into the building | ✅ (via BO-27) |

## 4. Building page (`/site/#/<siteId>/<buildingId>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-26 | P | Click a building card from the org grid | Opens `/site/#/…`, title "Pulse \| <Building>", **BUILDING** scope, Live/Historical/Analytics | ✅ |
| BO-27 | P | Building **Live** | Weather panel + Floors list (occupancy %, rooms/devices, Temp/Humidity/CO₂) | ✅ |
| BO-28 | P | Building **Historical** | Sections 01 Summary … 06 Water, AI Assessment, Performance Scorecard (Thermal/Space/Energy), AI Recommended Actions | ✅ |
| BO-29 | P | Building **Analytics** | Today/This Week/This Month analytics | Manual |
| BO-30 | P | Section tab **02 Comfort** | Comfort charts (temperature/humidity regulation) | Manual |
| BO-31 | P | Open the date-range picker (Historical) | Calendar opens; range updates the data | Manual |

## 5. Floor page (`/site/#/…/<floorId>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-32 | P | Click a floor (e.g. Ground Floor) | Title "Pulse \| Ground Floor", **FLOOR** scope, Rooms + Devices counts | ✅ |
| BO-33 | P | Observe room grouping | "Needs Attention (n)" / "Healthy (m)" groups | ✅ |
| BO-34 | P | Search rooms / Search devices | Lists filter | Manual |
| BO-35 | P | Observe the AC Meter device card | Power/Energy/Current/Voltage/PF/Freq | Manual |

## 6. Room page (`/site/#/…/<roomId>`)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-36 | P | Click a room (e.g. White Space 03) | Title "Pulse \| White Space 03", **ROOM** scope | ✅ |
| BO-37 | P | Observe the metric tiles | Temperature, Humidity, Occupancy (Occupied/Vacant), Illuminance | ✅ |
| BO-38 | P | Observe Equipment | HVAC card (Ambient/Target gauge, Speed Off/Low/Med/High, Mode Auto/Manual — **Control Restricted / View Only**), Lighting card (State ON, Dim level) | ✅ |
| BO-39 | P | Observe Sensors | Occupancy Sensor (Occupied), CO₂ Sensor (Monitoring) | Manual |
| BO-40 | N | Attempt to change HVAC Speed/Mode | Disabled (remote control not permitted) | Manual |

## 7. Device detail (HVAC / Lighting / Occupancy)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| BO-41 | P | Hover a device card | An `arrow_forward` navigation affordance appears (the **Lighting** card also highlights; HVAC/Occupancy show the arrow only) | Manual |
| BO-42 | P | Open the **HVAC** device | System diagram (Room → Cooling Coil → Fan → Supply), Ambient/Target, FCU Runtime, PICV %, Delta T, Dew Point, HVAC Mode; Speed/Mode **Control Restricted** | Manual |
| BO-43 | P | HVAC Live / Historical / Analytics tabs | Live diagram / historical charts / analytics | Manual |
| BO-44 | P | Open the **Lighting** device (e.g. L1) | LIGHT STATE (ON/OFF), BRIGHTNESS (lx), LIGHTS RUNTIME (h), active alarms ("Maintenance Due – Lights") + Live/Historical/Analytics | ✅ |
| BO-45 | P | Lighting Historical / Analytics | Historical: Brightness/Runtime charts + date range; Analytics: Today/This Week/This Month + AI Anomaly Report | ✅ |
| BO-46 | P | Open the **Occupancy Sensor** | Presence (Occupied/Vacant) status + detection history + Live/Historical/Analytics | Manual |
| BO-47 | P | Open the **CO₂ Sensor** | CO₂ readings + history | Manual |
| BO-48 | P | Back (`←`) from a device | Returns to the room | Manual |
| BO-49 | N | HVAC/Lighting controls | View-only ("Control Restricted") — no state change for Org Admin | Manual |

## Findings (Building Overview)

1. **Deep hierarchy is fully navigable** Organization → Site → Building → Floor → Room → Device, with the document title reflecting the current level and shareable hash URLs.
2. **Remote control restricted** — room/device HVAC Speed & Mode are view-only ("Control Restricted") for the Org Admin, consistent with other modules.
3. Sort (Name/Alarms) and status filter (All/Critical/Needs Attention/Good) are native selects; status filter correctly narrows the list (e.g. Critical → 2 of 15).
4. Some KPIs/metrics show "--" where telemetry is unavailable, and Performance Scorecard shows "No performance data available" for some scopes (expected per release notes).
5. **Device cards use a hover affordance** — an `arrow_forward` appears on hover to open the device detail (the Lighting card also highlights). Each device detail (HVAC / Lighting / Occupancy / CO₂) has its own Live / Historical / Analytics views and a back button.
