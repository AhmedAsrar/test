# Pulse v1.1.2 — Org Overview · Manual Test Cases

- **Page:** Org Overview (organization analytics landing)
- **URL:** `https://test.alt-pulse.com/org-overview`
- **Title:** `Pulse | ALEC`
- **Reached by:** clicking the **ALEC** root breadcrumb from any Site/Building/Floor/Room page
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/org-overview-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

---

## 1. Page shell & header

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-01 | P | Click **ALEC** from a site page | Navigates to `/org-overview`, ALEC **ORGANIZATION**, Live indicator | ✅ |
| ORG-02 | P | Read the header counts | Sites 7 · Buildings 15 · Floors 9 · Rooms 276 + Alarms (Critical/Major/Minor) | ✅ |
| ORG-03 | P | Observe the mode tabs | Live / Historical / Analytics + date-range control | ✅ |
| ORG-04 | E | Reload | Stays on the organization overview | ✅ |
| ORG-05 | P | Footer | `v1.1.2_TEST` | Manual |

## 2. Live view

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-06 | P | Observe **ORGANIZATION IEQ SCORE** | Radial gauge with % + vs-yesterday delta + last-updated | ✅ |
| ORG-07 | P | Observe sustainability cards | Total Energy (kWh), Water (m³), Cost (AED), CO₂ (kg) with sparklines + vs-last-month deltas | ✅ |
| ORG-08 | P | Hover a sparkline card info (ⓘ) | Tooltip / info shown | Manual |
| ORG-09 | P | Observe **SITE LISTING** | Site rows (ALEC DIC YARD, ICAD Warehouse, Jebali Ali Camps, Khazna, Marina…) with CO₂ Emission / Energy / Energy Cost metrics + alert badge | ✅ |
| ORG-10 | P | Scroll the Site Listing | More sites load / scroll works | Manual |
| ORG-11 | P | Click a site row / its ↗ arrow | Navigates to that site's `/site/#/<id>` page | ✅ |
| ORG-12 | P | "No data available" site (e.g. ICAD Warehouse) | Shows the empty state gracefully | Manual |

## 3. Historical & Analytics views

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-13 | P | Click **Historical** | Consumption/IEQ charts render + date-range ("Viewing Jun 16 – Jun 22, 2026") + Energy/Water tabs | ✅ |
| ORG-14 | P | Open the date-range picker | Calendar opens; selecting a range updates the charts | Manual |
| ORG-15 | P | Click **Analytics** | Today / This Week / This Month toggles + analytics content | ✅ |
| ORG-16 | P | Switch Today/This Week/This Month | Data updates for the range | Manual |
| ORG-17 | P | Return to **Live** | Live dashboard restored | Manual |

## 4. Active Alarms & Issues panel

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-18 | P | Observe the panel | Severity filters (All / Critical / Major / Minor) + alarm cards (severity, time, type, device) | ✅ |
| ORG-19 | P | Click a severity filter | List filters to that severity | Manual |
| ORG-20 | P | Each alarm card | Shows an **Acknowledge** action | ✅ |
| ORG-21 | P | Click the panel expand (↗) | Opens the full alarms view/modal | Manual |
| ORG-22 | P | Acknowledge an alarm | "Acknowledged" toast; card updates | Manual* |

\* Mutates shared TEST data — verified manually (see Overview Map alarm cases).

## 5. Map

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-23 | P | Observe the map | Dubai region with clustered site markers (6) | ✅ (zoom control) |
| ORG-24 | P | Hover a map marker | Marker highlights / tooltip appears | Manual |
| ORG-25 | P | Click a map marker | Selects / focuses that site | Manual |
| ORG-26 | P | Zoom in / Zoom out | Map zoom changes | Manual |
| ORG-27 | P | Toggle 2D/3D | Map view switches | Manual |
| ORG-28 | P | Drag the map | Pans / rotates | Manual |

## 6. End-to-end round trip

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| ORG-29 | P | Org Overview → site → building → floor → room → device, then breadcrumb back to ALEC | Each level loads; breadcrumb returns to `/org-overview` | Manual |

## Findings (Org Overview)

1. `/org-overview` is a dedicated route reached via the ALEC root breadcrumb; it mirrors the site/building analytics shell at organization scope.
2. Map markers and controls sit under a pointer overlay (same as Overview Map) — interactions work but a real click can be intercepted.
3. Some sites show "No data available" and some KPIs show "--" where telemetry is unavailable (expected per release notes).
4. Active-alarm Acknowledge mutates shared data — covered manually (automated alarm-mutation is intentionally avoided).
