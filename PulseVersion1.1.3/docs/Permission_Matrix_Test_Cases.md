# Pulse v1.1.2 — Permission Matrix: Test Cases

| | |
|---|---|
| **Module** | Permission Matrix |
| **Route** | `/settings/roles/permission-matrix` (Super Admin portal) |
| **Access** | Super Admin (`superadmintest@pulse.com`) |
| **Environment** | https://test.alt-pulse.com/ (build **v1.1.3_TEST**) |
| **API** | `GET /api/roles/permission-matrix`, `GET /api/modules` |
| **Automation** | `tests/permission-matrix.superadmin.spec.ts` (project `superadmin`) |
| **Date** | 2026-07-09 |

**Legend:** **+** positive · **−** negative · **◆** edge · **A** automated · **M** manual-only
**Result key:** ✅ Pass · ⚠️ Observation · 🐞 known bug (BUG-17)

---

## 1. Overview

The Permission Matrix is a **read-only** grid: **modules × roles**. Each row is a
module (with its number of *actions*), each column is a role, and each cell shows
the granted-action fraction **N/M** with an indicator:

| Indicator | Meaning |
|-----------|---------|
| 🟢 green check | all actions granted (`M/M`) |
| 🟠 orange dot | some actions granted (partial) |
| ⚪ grey minus | no actions granted (`0/M`) |

Header summary: **"N roles · 30 modules"**. A **"Search modules…"** box filters
the rows. The table scrolls horizontally (28 role columns).

**Modules (30):** Building, Floor, Room, Device, Maintenance, Alarms, FDD,
Smart Cx, Stop, AI Reports, AI ChatBot, Energy Savings, Compliance, Location,
User Management, Role Management, Branding settings, Log Management, Workflow
Management, Energy Breakdown, Energy, Comfort, Lighting, Air Quality, Systems,
AI Insights, Facility Mgr, ESG, Security, Executive.

---

## 2. Test cases

| ID | Type | Title | Steps | Expected | A/M | Result |
|----|:----:|-------|-------|----------|:---:|:------:|
| PM-01 | + | Page loads | Open `/settings/roles/permission-matrix` | Heading "Permission Matrix" + "N roles · 30 modules" summary render | A | ✅ |
| PM-02 | + | Module rows render | Inspect the first column | All 30 modules listed, each with "N actions" | A | ✅ |
| PM-03 | + | Role columns render | Inspect the header row | Role columns render (Organization Admin, Security, Executive, …) | A | ✅ |
| PM-04 | + | Permission cells show fractions | Inspect a cell | Cells show `N/M` (e.g. 5/5, 0/5, 2/5) with the correct indicator | A | ✅ |
| PM-05 | ◆ | Search filters modules | Type "Building" in Search | Only the **Building** row remains | A | ✅ |
| PM-06 | − | Search with no match | Type "zzzzz" | No module rows / empty state; no crash | A | ✅ |
| PM-07 | ◆ | Search is case-insensitive | Type "alarms" (lowercase) | The **Alarms** row matches | A | ✅ |
| PM-08 | 🐞 | Role columns are unique | Count unique role names vs total columns | Each role appears once (no duplicates) | A* | 🐞 BUG-17 (dupes) |
| PM-09 | + | Matrix API responds | `GET /api/roles/permission-matrix` | 200 with `{ total, roles }` and module permissions | A | ✅ |
| PM-10 | ◆ | Table scrolls horizontally | Inspect the grid | `scrollWidth > clientWidth` (role columns overflow, scrollable) | A | ✅ |
| PM-11 | M | Legend accuracy | Compare a green/orange/grey cell to the role's actual grants | Indicator matches the granted-action fraction | M | — |
| PM-12 | M | Expand a module row | Click a module's chevron | Row expands to per-action detail | M | — |
| PM-13 | M | Read-only | Attempt to change a cell | Matrix is view-only; no edits possible | M | — |

`*` PM-08 is automated with Playwright `test.fail()` — it asserts the **correct**
(unique-columns) behaviour, so it stays green while BUG-17 is open and will flag
when the duplicates are fixed.

---

## 3. Findings

1. **🐞 BUG-17 (Medium) — Duplicate seeded roles.** `GET /api/roles/permission-matrix`
   returns **28** roles including per-organization duplicates: **Organization Admin ×3,
   Security ×3, Executive ×3, ESG Manager ×3, Facility Manager ×3** (plus SI User/Admin ×2,
   Viewer ×2, Super Admin ×2). The columns are indistinguishable (no org label), and the
   "28 roles" count is inflated (~14 unique names). The matrix should de-duplicate or
   label each column with its organization.
2. **🐞 BUG-18 (High, security) — Broken access control.** Logged in as **Org Admin**
   (`orgadmintest@alt-pulse.com`, `accessLevel = "building"`, Settings hidden from nav),
   navigating directly to `/settings/roles/permission-matrix/` **still loads the full
   matrix** (28 roles across all orgs + platform), and `GET /api/roles/permission-matrix`
   returns **200/28** for the Org Admin token. Access is only enforced by hiding the nav
   link; the route and API are not guarded. Automated as `tests/permission-matrix-access.spec.ts`
   (`authenticated` project, `test.fail`).
3. **✅ Grid, search, and legend** otherwise render and behave correctly.

---

## 4. How to run

```
# Super Admin structure/search/API + BUG-17
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=superadmin permission-matrix.superadmin.spec.ts

# Org Admin access-control (BUG-18)
npx playwright test --config="Pulse version 1.1.2/playwright.config.ts" --project=authenticated permission-matrix-access.spec.ts
```
