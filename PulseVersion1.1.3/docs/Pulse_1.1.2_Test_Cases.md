# Pulse v1.1.2 — Comprehensive Test Cases

- **Build:** 1.1.2_TEST
- **Environment:** https://test.alt-pulse.com/
- **Login (Organization Admin):** `orgadmintest@alt-pulse.com`
- **Deployment date:** 01-07-2026
- **Author:** QA (Asrar)

Legend — **P** Positive · **N** Negative · **E** Edge · Status: `Auto` (automated in this suite) / `Manual`.

---

## 1. Authentication — `/login`

| ID | Type | Title | Steps | Expected | Status |
|----|------|-------|-------|----------|--------|
| AUTH-P1 | P | Valid Org Admin login | Enter valid email + password → Sign In | Redirect to `/`, "Portfolio Dashboard" title, greeting shown | Auto |
| AUTH-P2 | P | Session token issued | Login | `localStorage.jwt_token` set | Auto |
| AUTH-P3 | P | Forgot Password link | Inspect login form | Link points to `/forget-password` | Auto |
| AUTH-P4 | P | Password show/hide toggle | Type password → click eye icon | Value toggles masked/plain | Manual |
| AUTH-N1 | N | Wrong password | Valid email + bad password → Sign In | Stays on `/login`, "Invalid email or password." | Auto |
| AUTH-N2 | N | Unknown account | Bad email + bad password | Same auth error, no token | Auto |
| AUTH-N3 | N | Case-sensitive password | Valid email + upper-cased password | Auth error | Auto |
| AUTH-E1 | E | Empty submit | Click Sign In with empty fields | Inline "Email is required" + "Password is required." | Auto |
| AUTH-E2 | E | Empty password | Email only → submit | Inline "Password is required." | Auto |
| AUTH-E3 | E | Malformed email | `not-an-email` + password | Native `typeMismatch`, stays on login | Auto |
| AUTH-E4 | E | SQL injection input | `admin' OR '1'='1` | No auth, stays on login | Auto |
| AUTH-E5 | E | Very long input | 300-char email/password | Auth error, page stable | Auto |
| AUTH-E6 | E | Reload with no session | Reload `/login` | Stays on login | Auto |

## 2. Access control (anonymous)

| ID | Type | Title | Expected | Status |
|----|------|-------|----------|--------|
| SEC-N1 | N | Deep-link every protected route while logged out | Redirect to `/login` | Auto |
| SEC-N2 | N | No token before login | `jwt_token` null | Auto |
| SEC-E1 | E | Token cleared mid-session | Next navigation bounces to `/login` | Auto |

## 3. Portfolio Dashboard — `/`

| ID | Type | Title | Expected | Status |
|----|------|-------|----------|--------|
| DASH-P1 | P | Loads with greeting | Title "Portfolio Dashboard", "…Organization Admin" | Auto |
| DASH-P2 | P | Hierarchy counters | Sites/Buildings/Floors/Devices visible & > 0 | Auto |
| DASH-P3 | P | Health score + alarms | Health Score and Alarms widgets visible | Auto |
| DASH-P4 | P | Sustainability KPIs | Energy / Water / Cost / CO₂ tiles | Auto |
| DASH-P5 | P | Immediate Actions + report link | Panel + "view full report" link | Auto |
| DASH-P6 | P | Build footer | Footer shows `v1.1.2_TEST` | Auto |
| DASH-E1 | E | Carousel navigation | Next slide keeps a score card visible | Auto |
| DASH-E2 | E | Reload stability | Stays authenticated | Auto |
| DASH-P7 | P | Talk to My Building | Assistant entry point visible | Auto |

## 4. Asset Management — `/asset-management`

| ID | Type | Expected | Status |
|----|------|----------|--------|
| ASSET-P1 | P | Loads with "Asset Management" heading | Auto |
| ASSET-P2 | P | ORGANIZATION scope shown | Auto |
| ASSET-P3 | P | Sites/Buildings counters | Auto |
| ASSET-P4 | P | BMS Equipment section | Auto |
| ASSET-P5 | P | Building list drill-in (ALEMCO Head Office) | Auto |
| ASSET-E1 | E | Reload keeps scope | Auto |

## 5. Overview Map — `/overview-map`

| ID | Type | Expected | Status |
|----|------|----------|--------|
| MAP-P1 | P | Loads ALEC org view | Auto |
| MAP-P2 | P | Total energy + rooms counts | Auto |
| MAP-P3 | P | Water / Cost / CO₂ tiles | Auto |
| MAP-P4 | P | 2D/3D toggle present | Auto |
| MAP-E1 | E | Reload stability | Auto |

## 6. Reports — `/reports`

| ID | Type | Expected | Status |
|----|------|----------|--------|
| REP-P1 | P | AI Performance Report loads | Auto |
| REP-P2 | P | Score + Generated On timestamp | Auto |
| REP-P3 | P | Numbered sections (Briefing, Action priority, Energy) | Auto |
| REP-P4 | P | Reachable from dashboard link | Auto |
| REP-E1 | E | Reload stability | Auto |

## 7. AI modules

| ID | Type | Module | Expected | Status |
|----|------|--------|----------|--------|
| AI-P1 | P | ai-chat | PULSE AI Chatbot loads, greeting + quick prompts | Auto |
| AI-P2 | P | ai-chat | Chat input accepts text | Auto |
| AI-P3 | P | ai-insights | AI Insights Engine loads | Auto |
| AI-P4 | P | ai-insights | Building scope (known 1.1.2 fallback) | Auto |
| AI-P5 | P | energy-savings | Energy Intelligence + opportunities copy | Auto |
| AI-E1 | E | energy-savings | Reload stability | Auto |
| AI-P6 | P | ai-chat | Quick prompt returns a response | Manual |

## 8. Operations

| ID | Type | Module | Expected | Status |
|----|------|--------|----------|--------|
| OPS-P1 | P | compliance | Roadmap loads | Auto |
| OPS-P2 | P | compliance | LEED / WELL frameworks listed | Auto |
| OPS-P3 | P | fdd | Loads + **Integration Pending** banner | Auto |
| OPS-P4 | P | start-stop | Loads + Integration Pending | Auto |
| OPS-P5 | P | smart-cx | Loads + Integration Pending | Auto |
| OPS-P6 | P | maintenance | Loads + Integration Pending + Open Work Orders | Auto |
| OPS-P7 | P | maintenance-calendar | Loads + Integration Pending | Auto |

## 9. Settings · User Management — `/settings/users`

| ID | Type | Expected | Status |
|----|------|----------|--------|
| USR-P1 | P | Console loads | Auto |
| USR-P2 | P | User KPI tiles (Total/Active/Pending) | Auto |
| USR-P3 | P | Members table (Role/Status columns) | Auto |
| USR-P4 | P | Status filter tabs | Auto |
| USR-P5 | P | Invite User wizard page opens (not submitted) | Auto |
| USR-N1 | N | Invite with invalid email rejected | Manual |
| USR-N2 | N | Invite duplicate user rejected | Manual |
| USR-E1 | E | Reload stability | Auto |

## 10. Settings · Role Management — `/settings/roles`

| ID | Type | Expected | Status |
|----|------|----------|--------|
| ROLE-P1 | P | Console loads | Auto |
| ROLE-P2 | P | Role KPI tiles (Total/Active/Draft) | Auto |
| ROLE-P3 | P | Roles table (Status/Remote Control) | Auto |
| ROLE-P4 | P | Create New Role wizard page opens (not submitted) | Auto |
| ROLE-N1 | N | Create role with blank name rejected | Manual |
| ROLE-N2 | N | Duplicate role name rejected | Manual |
| ROLE-E1 | E | Reload stability | Auto |

## 11. Settings · Misc

| ID | Type | Module | Expected | Status |
|----|------|--------|----------|--------|
| SET-P1 | P | permission-matrix | Roles × modules grid, Org Admin column | Auto |
| SET-P2 | P | workflow | Hierarchical role tree + quick actions | Auto |
| SET-P3 | P | theme-settings | Theme colour panel (light/dark) | Auto |
| SET-P4 | P | profile | Account details for signed-in admin | Auto |
| SET-P5 | P | theme-settings | Colour change persists per theme | Manual |
| SET-E1 | E | settings | Desktop-only layout (responsive WIP) | Manual |

## 12. RBAC — permission & resource scope

| ID | Type | Persona | Expected | Status |
|----|------|---------|----------|--------|
| RBAC-P1 | P | Org Admin | resourceScope stored at organization level | Auto |
| RBAC-P2 | P | Org Admin | Dashboard shows > 1 site (full portfolio) | Auto |
| RBAC-P3 | P | Org Admin | Reaches every governed module, no access-denied wall | Auto |
| RBAC-P4 | P | Org Admin | Appears as a column in the Permission Matrix | Auto |
| RBAC-P5 | P | Org Admin | Can open user/role provisioning flows | Auto |
| RBAC-M1 | P | Facility Manager | Only assigned building(s) visible on dashboard/asset mgmt | Manual* |
| RBAC-M2 | P | Site-scoped user | Only assigned site's buildings/devices in data widgets | Manual* |
| RBAC-M3 | N | Read-only role | Create/Invite/Edit controls hidden or disabled | Manual* |
| RBAC-M4 | N | Restricted role | Deep-linking a disallowed module is blocked | Manual* |
| RBAC-M5 | P | Scoped user | Reports/AI/Overview data limited to resource scope | Manual* |

\* Requires provisioning scoped test users. Not automated because it would mutate
the shared TEST environment; execute manually or against an isolated dataset.

---

## Known issues (per release notes — expected, not defects)

1. Multiple-organization support still under development.
2. Page-speed optimisation not yet implemented.
3. Settings page not yet responsive.
4. AI Insights / Recommendations at Site/Org level use Building-level data.
5. Not-yet-integrated pages: FDD, Optimized Start/Stop, Smart Commissioning,
   Work Orders, Maintenance Calendar (show *Integration Pending*).
