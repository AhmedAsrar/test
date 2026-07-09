# Pulse v1.1.2 — AI Reports (AI Performance Report) · Manual Test Cases

- **Module:** AI Reports (sidebar **AI & Intelligence → AI reports**)
- **URL:** `https://test.alt-pulse.com/reports`
- **Title:** `Pulse | <Scope> | AI Performance Report`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/ai-reports-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

---

## 1. Report shell

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AIR-01 | P | Sidebar **AI & Intelligence → AI reports** | Opens `/reports`, "AI Performance Report", current building, score badge | ✅ |
| AIR-02 | P | Read the header | Breadcrumb (ALEC › Site › Building), **BUILDING** badge, "Generated On …", overall score (e.g. 65/100) | ✅ |
| AIR-03 | P | Observe the chapter tabs | 01 Briefing · 02 Action priority · 03 Thermal & air · 04 Energy · 05 Occupancy · 06 Playbook · 07 Data quality | ✅ |
| AIR-04 | P | Click a chapter tab | Scrolls/jumps to that chapter | Manual |
| AIR-05 | P | Scroll the report | All chapters render (Briefing, Overall Performance, scorecards, Summary, Evidence, What to do next, Opportunity, Benchmark Commentary) | ✅ |
| AIR-06 | P | Observe the pillar scorecards | Thermal Comfort / Space Utilization / Energy Efficiency (score /100 + target + commentary) | ✅ |
| AIR-07 | P | Observe **Evidence** | "10 findings from the period" numbered list | Manual |
| AIR-08 | P | Observe **What to do next** + **The Opportunity** | Priority actions + annual savings / cost / payback | Manual |
| AIR-09 | E | Reload | Report re-renders | ✅ |

## 2. Level toggle (Building / Floor)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AIR-10 | P | Observe the Building / Floor toggle | Two options; Building active by default | ✅ |
| AIR-11 | P | Click **Floor** | Report switches to floor level; title "… - <Floor> | AI Performance Report"; a floor selector appears | ✅ |
| AIR-12 | P | Pick a different floor | Report regenerates for that floor | Manual |
| AIR-13 | P | Return to **Building** | Building-level report restored | Manual |

## 3. Scope selector (Sites / Buildings)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AIR-14 | P | Click the top-right scope selector | Dropdown with **Sites** / **Buildings** tabs + breadcrumb (ALEC › Site) | ✅ |
| AIR-15 | P | Select another **building** (e.g. Whitespace (DIC)) | Report updates; title reflects the new building | ✅ |
| AIR-16 | P | Switch to the **Sites** tab and pick a site | Report updates to that site's buildings | Manual |
| AIR-17 | N | **[BUG-1]** Try to select another **organization** | **No "Organizations" option exists** — cannot switch org (see Bug Report) | ✅ (guard) |

## 4. AI & Intelligence menu (sibling pages)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| AIR-18 | P | AI & Intelligence → **AI insights** | Opens `/ai-insights` (AI Insights Engine) | ✅ (nav spec) |
| AIR-19 | P | AI & Intelligence → **Energy savings** | Opens `/energy-savings` (Energy Intelligence) | ✅ (nav spec) |

## Findings (AI Reports)

1. **BUG-1 — no organization switcher.** The scope selector only exposes Sites/Buildings of the current organization; there is no way to select another organization from AI Reports (consistent with the "multiple organizations WIP" known issue, but surfaced as a functional gap). See [Bug_Report.md](Bug_Report.md).
2. The report is AI-authored per Building/Floor with 7 chapters; the document title encodes the current scope (shareable).
3. Some pillars show "Below Average / Needs Improvement" with 0% compliance where telemetry indicates issues (data-driven, expected).
