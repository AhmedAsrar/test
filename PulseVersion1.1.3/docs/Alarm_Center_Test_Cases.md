# Pulse v1.1.2 — Alarm Center · Manual Test Cases

- **Page:** Alarm Center (Operations › Alarms)
- **URL:** `https://test.alt-pulse.com/alarms`
- **Title:** `Pulse | Alarms` · **Heading:** `Alarm Center`
- **Reached by:** sidebar **Operations** group → **Alarms**
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/alarm-center-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> ⚠️ Alarm counts are **live** and fluctuate between runs. Actions that **mutate**
> shared data (**Acknowledge / Clear / Assign / add comment**) are exercised
> manually only — they are intentionally **not** automated against the shared
> TEST environment.

---

## 1. Page shell & header

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-01 | P | Open Operations → **Alarms** | Loads `/alarms`, title `Pulse \| Alarms`, heading **Alarm Center**, **ORGANIZATION** scope, "Attention needed" | ✅ |
| ALM-02 | P | Read header sub-line | `Monitoring 7 sites · 15 buildings · N active alarms` | ✅ |
| ALM-03 | P | Observe the four severity tiles | **Critical / Major / Minor / Warning** with live counts | ✅ |
| ALM-04 | P | Observe the view tabs | **Live / Historical / Analytics** | ✅ |
| ALM-05 | P | Observe the search box | Placeholder `Search alarms...` | ✅ |
| ALM-06 | E | Reload the page | Returns to Alarm Center; last-used view mode is remembered | Manual |
| ALM-07 | P | Footer | `v1.1.2_TEST \| © 2026` | Manual |

## 2. Live view

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-08 | P | Click **Live** | List header shows **N ACTIVE ALARMS**; only currently-active alarms listed | ✅ |
| ALM-09 | P | Observe category chips | All / AC Meter / HVAC / Temperature & Humidity Sensor / CCTV Camera / BACnet Device / Water Meter / Generator / Lighting / CO₂ Sensor / Occupancy Sensor / Fire Alarm / Access Control / AQI Sensor with per-category counts | ✅ |
| ALM-10 | P | Observe an active alarm row | Severity badge · time (e.g. "1h ago") · alarm type · device · **Unassigned** / **Acknowledge** / **Clear** actions | Manual |
| ALM-11 | P | Note counts vs Historical | Live counts are much smaller (active only) than Historical totals | ✅ |

## 3. Historical view

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-12 | P | Click **Historical** | Adds **status tabs** (All / Active / Cleared / Acknowledged) + a **date-range** button; totals jump to the historical volume | ✅ |
| ALM-13 | P | Click **Active** status tab | List narrows to active only (≤ All total) | ✅ |
| ALM-14 | P | Click **Cleared** status tab | Shows cleared alarms with `CLEARED UNACK` label and a `Cleared: <date>` timestamp | Manual |
| ALM-15 | P | Click **Acknowledged** status tab | Shows only acknowledged alarms | Manual |
| ALM-16 | P | Click **All** status tab | Restores the full historical list | Manual |
| ALM-17 | P | Read a cleared row | `WARNING` · `CLEARED UNACK` · created time · type (Power Factor Failure) · device · `Cleared: <date>` | ✅ |

## 4. Date-range picker (Historical)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-18 | P | Click the date-range button (e.g. `Jun 30 – Jul 1, 2026`) | Opens a **dual-month calendar** with **Apply / Cancel** | ✅ |
| ALM-19 | P | Observe quick presets | **1D / 7D / 14D / 30D / 90D** shortcuts | ✅ |
| ALM-20 | P | Pick a range → **Apply** | Alarm totals + list update to the chosen window | Manual |
| ALM-21 | N | Open picker → **Cancel** | Picker closes, range unchanged | ✅ |
| ALM-22 | E | Widen to 90D | Larger totals; list still paginates correctly | Manual |

## 5. Severity & category filters

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-23 | P | Click **Critical** severity tile | List filters to critical alarms only | Manual |
| ALM-24 | P | Click a **category** chip (e.g. HVAC) | List filters to that device type; count reflects the chip badge | ✅ |
| ALM-25 | P | Combine category + severity (e.g. HVAC + Critical) | Filters **combine** (AND); e.g. HVAC + Critical = 0 (no critical HVAC alarms) | ✅ |
| ALM-26 | P | Click a chip with count **0** (e.g. Lighting 0) | Shows the empty state, no rows | Manual |
| ALM-27 | P | Toggle a filter off | Restores the previous, broader result set | ✅ |

## 6. Search

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-28 | P | Type a device name (e.g. `DB-365`) | List narrows to matching devices; count decreases | ✅ |
| ALM-29 | P | Clear the search box | Full list restored | ✅ |
| ALM-30 | N | Search gibberish (`zzxq-no-such-alarm-999`) | **0 ALARMS FOUND** + empty state `No alarms found for the selected filters.` (icon `search_off`) | ✅ |
| ALM-31 | E | Search + active filter combined | Search applies **on top of** the active severity/category/status filters | Manual |

## 7. Alarm Details dialog

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-32 | P | Click an alarm row | Opens **Alarm Details** dialog | ✅ |
| ALM-33 | P | Read the fields | **ORIGINATOR / SEVERITY / START TIME / DURATION / TYPE / STATUS** | ✅ |
| ALM-34 | P | Expand **ADDITIONAL INFORMATION** | Reveals the raw payload (e.g. `JSON {}`) | ✅ |
| ALM-35 | P | Observe **ACTIVITY** | Comment box `Add a comment...`; "No comments yet" when empty | ✅ |
| ALM-36 | P | ⚠️ Add a comment + submit (mutates) | Comment persists in the activity log | Manual |
| ALM-37 | P | Close via the **✕** control | Dialog dismisses, list unchanged | ✅ |
| ALM-38 | E | Open details for a **cleared** alarm | No Acknowledge/Clear actions (already resolved) | Manual |
| ALM-39 | P | ⚠️ Open an **active** alarm → **Acknowledge** (mutates) | Toast "Acknowledged"; status becomes acknowledged, action → View Details | Manual |
| ALM-40 | P | ⚠️ **Clear** an active alarm (mutates) | Alarm removed from active list; active count decrements | Manual |

## 8. Pagination

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-41 | P | Observe the pager | `Per page: 10` + `1–10 of N` + first/prev/next/last arrows | ✅ |
| ALM-42 | P | Click **next** | Advances to `11–20 of N` | ✅ |
| ALM-43 | P | Click **prev** | Returns to the previous page | ✅ |
| ALM-44 | E | On page 1 | **First** and **Prev** arrows are disabled | ✅ |
| ALM-45 | P | Open **Per page** dropdown | Options **10 / 20 / 30** | ✅ |
| ALM-46 | P | Select a larger page size | Page shows that many rows; `of N` unchanged | Manual |

## 9. Analytics view

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-47 | P | Click **Analytics** | Shows **Today / This Week / This Month** toggle | ✅ |
| ALM-48 | P | Read the KPI cards | Total Alarms · Critical · Major · **Resolution Rate** · **Acknowledgement Rate** · **Avg. Time to Resolve** | ✅ |
| ALM-49 | P | Observe **SEVERITY BREAKDOWN** | Critical / Major / Minor / Warning distribution | ✅ |
| ALM-50 | P | Observe **MOST FREQUENT ALARMS** | Ranked list (e.g. Power Factor Failure, Temperature Mismatch, Humidity Alert…) | ✅ |
| ALM-51 | P | Observe **MOST ALARMING DEVICES** | Ranked device list with alarm counts | ✅ |
| ALM-52 | P | Switch **Today → This Week → This Month** | KPIs + breakdowns recompute for the window | ✅ |

## 10. Scope selector (Site / Building)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-53 | P | Open the top-right **ALEC** selector | Dropdown with **SITES / BUILDINGS** tabs + `Search sites...` | ✅ |
| ALM-54 | P | Read the site list | 7 sites: ALEC DIC YARD, ICAD Warehouse, Jebali Ali Camps, Khazna Elysium Data Center, MARINA PLAZA, Ras Al-Khaimah Camps, WYNN | ✅ |
| ALM-55 | P | Select a site (e.g. **ALEC DIC YARD**) | Scope → **SITE**; header `Monitoring N buildings · M active alarms`; breadcrumb `ALEC › ALEC DIC YARD`; counts + list re-scoped | ✅ |
| ALM-56 | P | Switch to the **BUILDINGS** tab → pick a building (e.g. **Whitespace (DIC)**) | Scope → **BUILDING**; `Monitoring N active alarms in this building`; list re-scoped | ✅ |
| ALM-57 | P | Search sites in the selector | Site list filters by the typed term | Manual |
| ALM-58 | P | Repeat filters/search/details on a **second site** (e.g. ICAD Warehouse) | Same controls behave identically at site scope | Manual |
| ALM-59 | P | Repeat on a **second building** | Same controls behave identically at building scope | Manual |
| ALM-60 | E | Select a site with **no IEQ sensors** (e.g. ICAD Warehouse / WYNN blocks) | Informational note listing buildings that "have no IEQ sensors deployed and cannot be assessed" | Manual |
| ALM-61 | P | Click the **ALEC** root breadcrumb | Returns to organization scope | Manual |

## 11. Access control / RBAC

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ALM-62 | N | Visit `/alarms` while logged out | Redirects to `/login` | ✅ (access-control sweep) |
| ALM-63 | P | Data respects the user's resource scope | Only alarms for permitted sites/buildings are shown | Manual |

---

### Findings / observations captured during this pass

- **Live vs Historical labelling differs:** Live shows "**N ACTIVE ALARMS**", Historical/Analytics show "**N Alarms Found**" — same list widget, different header noun. Automation must handle both.
- **View mode is remembered** across reloads (persisted), so the default landing view can be Live *or* Historical depending on last use.
- **Filters combine (AND):** severity + category + status + search all stack; e.g. HVAC + Critical legitimately returns 0.
- **Per-page options are 10 / 20 / 30** (no 25/50/100).
- **Counts are live** and drift during a session (e.g. active alarms observed 6 → 11 → 21 while navigating) — expected for a real-time console.
