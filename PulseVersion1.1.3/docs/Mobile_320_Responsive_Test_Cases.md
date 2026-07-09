# Pulse v1.1.2 — Mobile 320px Responsive: Test Cases

| | |
|---|---|
| **Scope** | Mobile **320 px** responsive pass — modules, buttons, global overlays (AI Chatbot, Notifications) |
| **Reference page** | Permission Matrix (`/settings/roles/permission-matrix`) + global chatbot/notifications |
| **Tested as** | Org Admin (`orgadmintest@alt-pulse.com`) |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **Automation** | `tests/mobile-responsive.spec.ts` (project `authenticated`, viewport 320×858) |
| **Date** | 2026-07-09 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · 🐞 known bug (BUG-20)

---

## 1. Scope

A focused pass at the narrowest supported width (**320×858**): interacting with
modules/buttons, and exercising the **global overlays** — the **PULSE AI Chatbot**
(n8n-chat widget) and the **Notifications** panel — checking that content reflows
and fonts stay aligned/readable.

---

## 2. Test cases

| ID | Type | Title | Expected | A/M | Result |
|----|:----:|-------|----------|:---:|:------:|
| MB-01 | + | Page has no horizontal overflow @320 | `scrollWidth - clientWidth ≤ 2` | A | ✅ |
| MB-02 | + | AI Chatbot toggle reachable @320 | The chatbot toggle button renders | A | ✅ |
| MB-03 | + | Chatbot opens & window fits viewport | The chat window stays within `0 … innerWidth` | A | ✅ |
| MB-04 | + | Module row interaction keeps layout intact | Expanding a module keeps the page overflow-free | A | ✅ |
| MB-05 | 🐞 | Chatbot rich-content cards not clipped | No horizontally-clipped descendant in the chat window | A* | 🐞 BUG-20 |
| MB-06 | M | Chatbot KPI cards readable | Total Energy/Water/Cost values fully visible (e.g. 19306.20 kWh) | M | 🐞 BUG-20 (clipped) |
| MB-07 | M | Chatbot header title | "PULSE AI Chatbot" not truncated / not overlapping controls | M | ⚠️ crowded (BUG-20) |
| MB-08 | M | Notifications panel | Alarm cards fully readable (device/originator not cut off) | M | 🐞 BUG-20 (clipped) |
| MB-09 | M | Module chevrons / expand | Every module row expands to show its per-action detail | M | ✅ |
| MB-10 | M | Header controls (bell/theme/logout) | All three header icons are tappable and not overlapping | M | ✅ |
| MB-11 | ◆ | Theme toggle @320 | Light/Dark switch works and keeps layout intact | M | ✅ |
| CU-01 | + | Create User page fits @320 | No page-level horizontal overflow on the wizard | A | ✅ |
| CU-02 | + | Create User stepper renders | All three step labels (Identity / Resource Scope / Review) present | A | ✅ |
| CU-03 | 🐞 | Create User stepper spacing | “RESOURCE SCOPE” and “REVIEW” labels should not crowd/overlap | M | 🐞 BUG-21 (~12px gap) |
| CU-04 | 🐞 | Create User action buttons | Cancel / Save as Draft / Review buttons align cleanly | M | 🐞 BUG-21 (wrap to misaligned rows) |

`*` MB-05 is automated with Playwright `test.fail()` — it asserts the **correct**
(no-clipping) behaviour, so it stays green while BUG-20 is open and will flag
when the chatbot cards are made responsive.

---

## 3. Findings

1. **🐞 BUG-20 (Medium) — AI Chatbot & notification cards clipped at 320 px.**
   Inside the chatbot the **Total Energy / Water / Cost** KPI cards render in a
   fixed narrow 3-column row that is too small at 320 px, so labels truncate
   ("Energy Consu…") and **values are clipped** ("1930" instead of 19306.20 kWh,
   "42.0" instead of 42.08 m³) — the data is unreadable. The header title
   "PULSE AI Chatbot" is crowded against the window controls. The **Notifications**
   alarm cards are likewise cut off on the right (device/originator names). The
   full values exist in the DOM but are visually cut by fixed-width,
   `overflow:hidden` containers. Fix: make the chatbot/notification cards reflow
   (stack / full-width) below ~`sm`.
2. **✅ The page itself and the chatbot window fit** the 320 px viewport (no
   page-level horizontal overflow); module interaction and header controls work.
3. **🐞 BUG-21 (Low) — Create User wizard stepper crowds at 320 px.** The step
   labels “RESOURCE SCOPE” and “REVIEW” sit only ~12 px apart (rendering as
   “RESOURCE SCOPEREVIEW”), and the action buttons wrap to misaligned rows. The
   crowding is marginal/font-dependent, so it is tracked via screenshot rather
   than a brittle pixel-gap assertion. Fix: shorten/stack/hide the step labels
   and stack the action buttons on mobile.

---

## 4. How to run

```
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=authenticated mobile-responsive.spec.ts
```
