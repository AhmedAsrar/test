# Pulse v1.1.2 — Home / Portfolio Dashboard · Manual Test Cases

- **Page:** Home / Portfolio Dashboard
- **URL:** `https://test.alt-pulse.com/` (route `/`)
- **Title:** `Pulse | Portfolio Dashboard`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/dashboard.spec.ts`, `tests/home-building-performance.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

---

## 1. Page load & header

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| HOME-01 | P | Log in as Org Admin | Lands on `/`, title "Pulse \| Portfolio Dashboard", greeting "Good morning/afternoon/evening, Organization Admin" | ✅ |
| HOME-02 | P | Observe the header health gauge | Health Score gauge renders a % (e.g. 54%) | ✅ |
| HOME-03 | P | Observe hierarchy counters | Sites / Buildings / Floors / Devices show numeric values ( > 0 for Org Admin) | ✅ |
| HOME-04 | P | Observe sustainability KPIs | Energy (kWh), Water (m³), Cost (AED), CO₂ (kg) tiles render (value or "--" when no data) | ✅ |
| HOME-05 | P | Observe alarm summary | "Alarms" total + Critical / Major / Minor / Warning counts render | ✅ |
| HOME-06 | E | Click the Health Score / Alarms / KPI tiles | **Display-only** — no navigation or dialog (cursor: default). Confirm they are not interactive | ✅ |
| HOME-07 | E | Reload the page (F5) | Stays authenticated on `/`, all widgets re-render | ✅ |
| HOME-08 | P | Read the footer | Shows `v1.1.2_TEST | © 2026, All Rights Reserved.` | ✅ |
| HOME-09 | E | Click footer "Terms of Use" / "Privacy Policy" / "Support" | **Known gap:** static text, not links — nothing happens. Log as minor defect | ✅ |

## 2. Building Performance carousel

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| HOME-10 | P | Observe the "Building Performance" section | Card carousel with building cards (image, name, Score /100, Thermal/Space/Energy %, top recommendation) | ✅ |
| HOME-11 | P | Wait ~5s without interacting | Carousel **auto-rotates** (~every 2s) through 15 slides | Manual |
| HOME-12 | P | Hover the mouse over the carousel | Auto-rotation **pauses** while hovered | Manual |
| HOME-13 | P | Click the **Next slide** (›) arrow | Advances to the next card/group | ✅ |
| HOME-14 | P | Click the **Previous slide** (‹) arrow | Returns to the previous card/group | ✅ |
| HOME-15 | P | Click a slide dot (e.g. "Go to slide 5") | Jumps directly to that slide (e.g. shows Site Office blocks) | ✅ |
| HOME-16 | P | Click a building card (e.g. STRIVE Tent) | Navigates to that building's report: `/reports/#building/<id>`, title "Pulse \| <Building> \| AI Performance Report" | ✅ |
| HOME-17 | P | Click "expand_more +N more actions" on a card | Opens modal "Immediate Actions — <Building>" listing Critical/High actions with **Impact** and **Cost** | ✅ |
| HOME-18 | P | In the actions modal, click **Close** | Modal closes, returns to dashboard | ✅ |
| HOME-19 | E | Open the actions modal, press `Esc` | Modal closes | Manual |
| HOME-20 | P | Click "CLICK TO VIEW FULL REPORT →" | Navigates to `/reports` | ✅ |
| HOME-21 | E | On a card with no sensor data ("--" metrics) | Card still renders name + "--" placeholders; recommendation prompts sensor install | Manual |

## 3. Immediate Actions Required panel

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| HOME-22 | P | Scroll to "Immediate Actions Required (N)" | Lists action cards: severity (Critical/High/Medium), description, Impact, building tag, category tag, cost range, timeline | ✅ |
| HOME-23 | P | Click "+N more actions across all buildings" | Expands the list **inline** to show all actions | ✅ |
| HOME-24 | P | Inspect each action card | Cost (e.g. "AED 500–2,000") and "Timeline: 1–3 days" shown | ✅ |

## 4. Chat assistant

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| HOME-25 | P | Click the floating purple launcher (bottom-right) / "Talk to My Building" | Opens the "Talk to your Smart Building Agent" chat window with an input | ✅ |
| HOME-26 | P | Type a question and send | Chat accepts input and returns a response (n8n agent) | Manual |
| HOME-27 | P | Click the chat Close (✕) | Chat window closes, launcher remains | Manual |
| HOME-28 | P | Click the chat Expand icon | Chat expands to a larger/full view | Manual |

## 5. Left navigation rail

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| HOME-29 | P | Hover the collapsed sidebar | Reveals labels: Home, Asset Management, Portfolio Analytics, AI & Intelligence, Operations, AI Engineer, Settings, Notifications, Dark Mode, font-size, Account | Manual |
| HOME-30 | P | Click **Home** icon from another module | Returns to `/` (Portfolio Dashboard) | ✅ |
| HOME-31 | P | Click **Asset Management** icon | Navigates to `/asset-management` | ✅ (nav spec) |
| HOME-32 | P | Click **Overview Map** icon | Navigates to `/overview-map` | ✅ (nav spec) |
| HOME-33 | P | Click **Notifications** (bell) | Opens notifications panel/list | Manual |
| HOME-34 | P | Click **Dark Mode** (moon) toggle | Theme switches light ↔ dark; persists on reload | Manual |
| HOME-35 | P | Click **font-size** (A A / text_fields) | Adjusts UI font scale | Manual |
| HOME-36 | P | Open **Account** menu → Profile / Logout | Profile opens `/settings/profile`; Logout clears session → `/login` | Manual |
| HOME-37 | N | From the building **Report** hash-view (`/reports/#building/...`) click Home | **Known quirk:** home link may not navigate from the hash-routed report view — verify / log | Manual |

## Findings summary (Home page)

1. **Footer legal links non-functional** — "Terms of Use / Privacy Policy / Support" are static text, not links (HOME-09).
2. **Carousel auto-rotation** — no visible pause/play control; rotation only pauses on hover, which can make precise clicks awkward (HOME-11/12).
3. **Home link from report hash-view** — does not reliably navigate back to `/` from `/reports/#building/...` (HOME-37) — verify whether intended.
4. **Collapsed sidebar navigation requires hover-expand** — clicking a collapsed nav icon does not navigate until the rail has been hovered/expanded; a single click on the collapsed icon is a no-op (HOME-30/31/32).
5. Sustainability KPIs (Water/Cost/CO₂) show "--" where source data is not yet available (expected per release notes).
