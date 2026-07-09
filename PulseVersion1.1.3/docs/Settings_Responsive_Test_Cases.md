# Pulse v1.1.2 — Settings Module: Responsive Test Cases

| | |
|---|---|
| **Module** | Settings module (all Org-Admin-reachable pages) |
| **Routes** | `/settings/profile`, `/settings/theme-settings`, `/settings/users`, `/settings/roles`, `/settings/roles/permission-matrix`, `/settings/roles/workflow` |
| **Tested as** | Org Admin (`orgadmintest@alt-pulse.com`) |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **Automation** | `tests/settings-responsive.spec.ts` (project `authenticated`) |
| **Date** | 2026-07-09 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · 🐞 known bug (BUG-19)

---

## 1. Scope

Responsive behaviour of **every Settings page an Org Admin can reach** across
breakpoints: **Profile**, **Theme Settings**, **Users**, **Roles**, **Permission
Matrix** and **Workflow**. (Several of these are Super-Admin surfaces reachable
only because of **BUG-18**; here they are checked purely for responsive layout.)

The **Profile** page has a header card (avatar + name + email + status chips), an
**Account Details** panel and a **Recent Activity** list. The **Users / Roles /
Permission Matrix** pages use data tables (expected to scroll horizontally inside
their own container, not the page).

**Breakpoints tested:** Desktop 1280×800 · Tablet 768×1024 · Mobile 390×844 ·
Mobile 320×858.

---

## 2. Test cases

| ID | Type | Scope | Title | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| SR-01 | + | 6 pages × 4 breakpoints | No page-level horizontal overflow | `scrollWidth - clientWidth ≤ 2` (inner table scroll is allowed) | A | ✅ (24/24) |
| SR-02 | + | Profile × 4 breakpoints | Key content visible | Email, “Account Details”, “Access Level” render | A | ✅ |
| SR-03 | 🐞 | Profile @320 | Header stacks on mobile | Header should switch to a **column** layout on small screens | A* | 🐞 BUG-19 |
| SR-04 | 🐞 | Profile @320 | Name/email column not cramped | Text column should have a comfortable width (> 200 px) | A* | 🐞 BUG-19 |
| SR-05 | + | Users/Roles/Matrix @320 | Wide tables scroll inside their container | Table overflows horizontally **within its wrapper**, not the page | A | ✅ |
| SR-06 | M | all | Status chips / rows readable | Chips wrap, label+value pairs stay aligned | M | ✅ |
| SR-07 | M | Profile @320 | Header vs avatar spacing | Name/email never touch/overlap the avatar | M | ⚠️ cramped (BUG-19) |
| SR-08 | ◆ | tablet↔mobile | Reflow on resize | Layout reflows without broken gaps or overlap | M | — |

`*` SR-03 / SR-04 are automated with Playwright `test.fail()` — they assert the
**correct** (stacked, non-cramped) mobile behaviour, so they stay green while
BUG-19 is open and will flag when the header is made responsive.

> **Automation result:** `settings-responsive.spec.ts` — **31 passed** (24 overflow
> checks × 6 pages × 4 breakpoints + 4 Profile content checks + 2 BUG-19 markers +
> 1 setup). Earlier apparent Theme/Workflow failures at Desktop-1280 were a **test
> artifact** (a loose text marker matched the *hidden* collapsed-sidebar nav
> label) — fixed by using unique visible page text; **not** an app defect.

---

## 3. Findings

1. **🐞 BUG-19 (Low) — Profile header not responsive on mobile.** The header is a
   `display:flex; flex-direction:row` at **all** widths and never stacks. On a
   320 px screen the name/email are squeezed into a **~110 px column** beside a
   fixed avatar (`name.left ≈ 136` at both 320 px and 280 px), so “Organization
   Admin” wraps tight against the avatar (cramped / near-overlapping). No page
   overflow. Fix: stack the header vertically (or resize the avatar / widen the
   text) below the `sm` breakpoint.
2. **✅ All six Settings pages have no page-level horizontal overflow** at any
   tested breakpoint. The Users / Roles / Permission-Matrix tables correctly
   scroll **inside their own container** on mobile rather than breaking the page.
3. **✅ Content stays visible** across breakpoints (Profile details, table
   headers, theme controls, workflow hierarchy).

---

## 4. How to run

```
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=authenticated settings-responsive.spec.ts
```
