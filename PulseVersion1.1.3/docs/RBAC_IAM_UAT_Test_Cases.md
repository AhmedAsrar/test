# Pulse — RBAC / IAM Onboarding UAT · Test Cases (Acceptance Criteria)

- **Feature:** Super Admin IAM / onboarding (Platform → System Integrator → Tenant)
- **Build:** **1.1.3_TEST** (Super Admin portal) · Environment: https://test.alt-pulse.com/
- **Login:** Super Admin — `superadmintest@pulse.com`
- **Reference:** `Pulse_IAM_Onboarding_UAT_Acceptance_Criteria.md`
- **Automated coverage:** `tests/rbac-iam.superadmin.spec.ts` (project `superadmin`)

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> ⚠️ **Non-destructive automation:** the automated suite verifies structure, empty
> states, form validation, tier gating and live counters, but **never performs the
> final Create Role / Send Invite / Onboard Organization save** (those would mutate
> the shared onboarding environment on every run). The end-to-end *mutating* steps
> are marked **Manual** below.

---

## AC-01 · Super Admin Dashboard — Empty State  ✅ PASS

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-01a | P | Load `/` (Overview) with no org/SI/user | Platform Health: Organizations **0**, System Integrators **0**, Total Users **0**, Org Admins **0** | ✅ | ✅ |
| RB-01b | P | Organizations card sub-text | **"None onboarded"** | ✅ | ✅ |
| RB-01c | P | System Integrators card | **"0 admin · 0 users"** | ✅ | ✅ |
| RB-01d | P | Total Users card | **"0 active · 0 inactive"** | ✅ | ✅ |
| RB-01e | P | Org Admins card | **"All orgs assigned"** | ⚠️ shows the copy, but it's **misleading at zero-state** (no orgs to assign) — flag to design | ✅ |
| RB-01f | P | Organizations panel | **"No organizations onboarded yet."** + **+ Add Organization** | ✅ | ✅ |
| RB-01g | P | Infrastructure Overview panel | **"No organizations configured."** | ✅ | ✅ |
| RB-01h | P | Recent Activity panel | Empty-state text | ⚠️ panel present, but may already list **login/session events** — not strictly "No recent activity" on a used env | ✅ (tolerant) |
| RB-01i | P | Pending Actions | **"No system integrators onboarded"** · `high` · "Create an SI admin to start onboarding" | ✅ | ✅ |
| RB-01j | P | Pending Action deep-links to Create/Invite flow | Navigates to onboarding | Manual — confirm target with dev | Manual |
| RB-01k | P | Header actions in zero-state | **Invite User** + **Export Report** visible/enabled | ✅ | ✅ |
| RB-01l | E | No broken widgets / `NaN` / undefined | Clean render | ✅ (no NaN/undefined) | ✅ |

## AC-02 · Create Platform-level Role (Step 1)  ✅ PASS

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-02a | P | Open Create Role → Step 1 | Role Name*, Description (optional), Role Tier* | ✅ | ✅ |
| RB-02b | P | Role Tier dropdown options | Exactly **Platform / System Integrator / Tenant** (+ "Select a tier…") | ✅ | ✅ |
| RB-02c | N | Submit with empty fields | Blocked + validation ("Please select a tier", "required") | ✅ | ✅ |
| RB-02d | N | Role name > 50 chars | Rejected ("…cannot exceed 50…") | ✅ | ✅ |
| RB-02e | E | Role name blank / non-alphanumeric | Validation error | ✅ (blank blocked) · Manual (char-set) | Partial |
| RB-02f | P | Valid name + Platform tier → Next | Advances to Step 2 (Permissions) | ✅ | ✅ |
| RB-02g | P | Stepper indicates current/next steps | 01 Role Name (active) → 02 Permissions → 03 Review | ✅ | ✅ |
| RB-02h | — | Note | The advance button is labelled **"Next →"** (AC text says "Step 2: Permissions"); Role Name/Description have **no native `maxLength`** (JS-validated) | Observation | — |

## AC-03 · Role Permissions (Step 2)  ✅ PASS

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-03a | P | Observe permission groups | Collapsible categories with `N modules` + fraction (e.g. AI Operations `0/24`, Intelligence `0/14`, Monitor `0/16`, Resource `0/28`, Role Based Dashboards `0/24`, Settings `0/19`) | ✅ | ✅ |
| RB-03b | P | Module row actions | 6 toggles: **View, Add, Edit, Delete, Export (download), Control (remote control)** | ✅ | Manual |
| RB-03c | P | Toggle a permission | Category fraction updates in real time (`0/24` → `1/24`) | ✅ | ✅ |
| RB-03d | P | **Select All** (category) | Enables all actions → fraction reaches max (`24/24`) | ✅ | ✅ |
| RB-03e | P | Collapse/expand via chevron | Hides module table, preserves selections | ✅ | Manual |
| RB-03f | P | "Search modules…" | Filters modules/categories in real time | ✅ present | ✅ (presence) |
| RB-03g | P | **Sidebar visibility matches permissions** — module with no View access must not appear in that role's sidebar | Requires assigning the role to a user and logging in | Manual (E2E) | Manual |
| RB-03h | P | Permissions persist to Review (Step 3) + save | Saved on role creation | Manual (mutation) | Manual |
| RB-03i | P | Edit existing role pre-populates toggles | Exact prior state | Manual | Manual |

## AC-04 · Add Platform Role into Workflow  ✅ PASS (structure)

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-04a | P | Open Workflow Management | "All Organizations" filter at top | ✅ | ✅ |
| RB-04b | P | First load hierarchy | **Tier 1 — Pulse Platform Team** → **Super Admin / Platform Root** with `+` | ✅ | ✅ |
| RB-04c | P | Legend | Platform root / Pulse team / System Integrator / Org Admin / Default org role / Custom role | ✅ | ✅ |
| RB-04d | P | Canvas controls | pan/zoom (`+`,`−`), fit-to-screen, reset, zoom % (90%) | ✅ | ✅ |
| RB-04e | P | Click `+` under Super Admin → attach a Platform-tier role as child | New sibling node under Tier 1 | Manual (mutation) | Manual |
| RB-04f | P | Only Platform-tier roles addable under Tier 1 | SI/Tenant roles not selectable | Manual | Manual |
| RB-04g | P | Drag-to-reparent | Actually re-parents where rules allow | Manual | Manual |
| RB-04h | P | Remove node with children | Confirmation / blocked until reassigned | Manual | Manual |
| RB-04i | P | "Support" BREAK-GLASS tag configurable | Not hardcoded | Manual — confirm with dev | Manual |

## AC-05 · Invite User with Platform Role  ✅ PASS (structure) · ⚠️ findings

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-05a | P | Open Create New User → Step 1 Identity | Full Name, Designation, Employee ID, Email, Phone (country selector), Department, Assign Role, Profile Photo upload | ✅ present | ✅ |
| RB-05b | P | Mandatory fields marked `*` | Full Name, Designation, Employee ID, Email all `*` | ⚠️ **Designation is NOT marked required** (`*`) though AC expects mandatory — **FINDING** | ✅ (partial) |
| RB-05c | P | Phone country default | Default **+971** | ⚠️ country selector present; **+971 default not confirmed** — verify | Manual |
| RB-05d | N | Invalid email format | Blocked by validation | ✅ (native `type=email` typeMismatch) | ✅ |
| RB-05e | P | Assign Role dropdown lists Platform roles | Shows AC-02/04 platform roles | Empty (0 roles in env) — verify after creating a role | Manual |
| RB-05f | P | **Save as Draft** (partial record) | Persists without all mandatory fields; appears under **Drafts** | ✅ button present · save = Manual | ✅ (presence) |
| RB-05g | P | After invite | User Management shows user **INVITED** + Employee ID + Role label | Manual (mutation) | Manual |
| RB-05h | P | Summary counters increment (Total Users, Pending Invites) | +1 each | Manual | Manual |
| RB-05i | P | List filters All/Active/Inactive/Deactivated/Drafts | Filter correctly | ✅ filters present | Manual |
| RB-05j | P | Edit / Delete row actions | Available & functional | Manual | Manual |
| RB-05k | P | Invited user lands with role's sidebar/permissions | Matches AC-03 | Manual (E2E) | Manual |

## AC-06 · Invited User Creates System Integrator Role  — Manual (E2E)

| ID | Type | Expected | Result | Auto |
|----|------|----------|:------:|:---:|
| RB-06a | P | Invited platform user can Create Role with **Role Tier = System Integrator** | Tier option exists (verified in AC-02) · full flow Manual | Manual |
| RB-06b | P | SI-tier role appears under **Tier 2 — System Integrator** in Workflow, correctly coloured | Manual | Manual |
| RB-06c | P | SI role assignable via Invite (dropdown tier-scoped) | Manual — verify tier-scoping | Manual |
| RB-06d | P | SI node supports `+`/`−`/reparent | Manual | Manual |
| RB-06e | N | User without SI-manage permission can't select/enable "System Integrator" tier | Manual — confirm gating with dev | Manual |

## AC-07 · Tenant-Level Seeded Roles  — Manual / Backend (needs org onboarded)

| ID | Type | Expected | Result | Auto |
|----|------|----------|:------:|:---:|
| RB-07a | P | New org auto-seeds **5 default tenant roles** (no manual creation) | Manual — verify after onboarding | Manual |
| RB-07b | P | Seeded set matches backend spec (e.g. Organisation Admin, Facility Manager, Executive Manager, Security, ESG Manager) | Manual — confirm exact 5 | Manual |
| RB-07c | P | Render under **Tier 3 — Organisation**, nested under Organisation Admin (Tenant Root); "Default org role" colour | Manual | Manual |
| RB-07d | P | Custom roles nestable under seeded roles without altering the 5 | Manual | Manual |
| RB-07e | N | Seeded roles cannot be deleted (blocked/warned) | Manual — confirm delete-protection | Manual |
| RB-07f | P | Seeded roles carry a sane default permission set (not zero) | Manual | Manual |

## AC-08 · System Integrator — Organization Onboarding Empty State  ✅ PASS

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-08a | P | Open SI Organization Dashboard (`/systemintegrator/`) | Title **"Organization Dashboard"**, **"No Organizations Yet"** + **+ Add Organization** | ✅ | ✅ |
| RB-08b | P | Empty-state copy | "Get started by adding your first organization. Connect to ThingsBoard to sync your building hierarchy." | ✅ (verbatim) | ✅ |
| RB-08c | P | Click **Add Organization** | Routes to **Configure ThingsBoard** (AC-09) | ✅ | ✅ |
| RB-08d | E | Page title rendering (AC noted clipped "ganization Dashboard") | Full title | ✅ renders **"Organization Dashboard"** fully — clipping **not reproduced** | ✅ |
| RB-08e | N | "Add Organization" gated by permission | Hidden/disabled if no permission | Manual — confirm permission gating | Manual |

## AC-09 · ThingsBoard Configuration  ✅ PASS (structure)

| ID | Type | Steps | Expected | Result | Auto |
|----|------|-------|----------|:------:|:---:|
| RB-09a | P | Wizard stages | **Configure ThingsBoard → Sync Hierarchy → Edit Display Names** (current highlighted) | ✅ | ✅ |
| RB-09b | P | Immutability note | "Organization ID comes from ThingsBoard (pre-existing). Pulse does NOT generate it. All entity IDs … immutable — you can only change display names." | ✅ (verbatim) | ✅ |
| RB-09c | P | Organization ID field | Required; placeholder `64f1a2b3c4d5e6f7a8b9c0d1` | ✅ | ✅ |
| RB-09d | P | ThingsBoard URL field | Required; validates URL (`https://tbservice.alt-pulse.com`) | ✅ (`type=url`) | ✅ |
| RB-09e | P | Authentication Method dropdown | Required; valid options (JWT / API Key — confirm list) | ✅ present (custom dropdown) · options Manual | Partial |
| RB-09f | P | **Save & Validate** gating | Disabled until Org ID + URL + Auth all provided | ✅ **disabled initially** | ✅ |
| RB-09g | P | Save & Validate → auth against TB | Clear success/failure feedback | Manual (needs real TB creds) | Manual |
| RB-09h | P | Org ID read-only after initial save | Non-editable | Manual (mutation) | Manual |
| RB-09i | P | Sync Hierarchy pulls building data; Edit Display Names renames display-only (IDs immutable) | Manual | Manual |
| RB-09j | N | Cancel discards input, no orphaned org | Manual | Manual |
| RB-09k | E | Re-run Sync Hierarchy doesn't duplicate entities | Manual | Manual |

## Cross-Cutting / Regression  — mostly Manual (E2E)

| ID | Type | Expected | Result | Auto |
|----|------|----------|:------:|:---:|
| RB-X1 | P | Tier restrictions enforced across Create Role / Workflow / Assign Role | Manual (needs roles of each tier) | Manual |
| RB-X2 | P | Permission changes cascade to sidebar for all tiers | Manual (E2E) | Manual |
| RB-X3 | P | Dashboard counters update as flow progresses AC-01→AC-09 | Manual (E2E) | Manual |
| RB-X4 | P | Full flow completes with no page/console errors | ✅ no console errors on visited screens · full E2E Manual | Partial |

---

### Findings summary
0. **✅ FIXED (BUG-6) — Create Role now works.** Re-running the mutating happy-path, **`POST /api/roles` now returns 201 Created** for a **Platform** role; the client still sends `organizationId:""` but the backend now stores `organizationId: null` and the role is created (`isActive:true, isDraft:false`). Verified the new role **"QA E2E Platform Role 2"** appears in Role Management and is **immediately assignable** in the Invite-User role dropdown. *(Minor residual: successful create does not auto-redirect to the role list.)* Originally this was a **🔴 blocker** (400 `{"error":"Invalid organizationId"}`, silent failure).
0a. **🟠 BUG-7 — Edit Role does not pre-populate the Role Tier.** On `/settings/roles/edit`, **Name + Description** pre-populate and (Step 2) the **permission toggles pre-populate exactly as saved** (verified *Monitor 16/16* → **AC-03i PASS**), **but the Role Tier resets to "Select a tier…"**, blocking Next until re-selected (data-integrity risk). Medium.
0b. **✅ FIXED (BUG-8) — Invite User now works end-to-end.** `POST /api/user/register` now reaches the backend (no CORS block) and returns **201 Created** `{"message":"Registration successful…","userId":"…"}`; the invited user shows **INVITED** in User Management and **Pending Invites** increments (success toast shown). Originally a 🔴 blocker (CORS → `TypeError: Failed to fetch`, silent). *Residual:* with an RFC 2606 reserved email domain (`@example.com`) the backend still creates the user but returns **500** at mail-send with **no user-facing toast** (silent error path); `resourceScope` is sent empty for Platform-tier roles (scope step skipped).
1. **AC-01 (design):** "Org Admins → **All orgs assigned**" copy is misleading in the zero-state (there are no orgs to assign). *(AC self-flags this.)*2. **AC-01 (behaviour):** the **Recent Activity** panel may already show login/session events, so "No recent activity" only holds on a pristine env.
3. **AC-05 (defect):** **Designation** field is **not marked required (`*`)** although the AC lists it as mandatory.
4. **AC-05 (verify):** Phone-number **default country code +971** not confirmed (country selector present).
5. **AC-02 (copy):** advance button reads **"Next"** (AC text says "Step 2: Permissions"); name/description have **no native `maxLength`** (JS-validated only).
6. **AC-08 (positive):** the previously-suspected clipped title renders fully as **"Organization Dashboard"** — **not reproduced**.
7. **Build:** the Super Admin portal reports **v1.1.3_TEST** (newer than the 1.1.2 tenant app).
8. Mutating E2E steps (create role, add to workflow, invite, SI role, org onboarding via ThingsBoard, tenant seeding) are documented as **Manual** to avoid polluting the shared onboarding environment on each automated run.

### Re-test 2026-07-07 (after fixes, with 1 org onboarded)
- **AC-01 (populated) PASS:** Overview now shows **Organizations 1 (ALEC, Synced/Active)**, Infrastructure **7 sites / 15 buildings / 1115 devices**, real **Recent Activity** feed, and **Pending Actions** (“1 org missing admin”, “No system integrators onboarded”). The **Org Admins → “All orgs assigned”** copy is still shown with **0** admins → finding #1 confirmed misleading.
- **AC-05 (invite) PASS — BUG-8 fixed:** full invite completes (201), user shows **INVITED**, Pending Invites increments. Phone defaults to **+971** (finding #4 resolved).
- **AC-08 (SI Org Dashboard, populated) PASS:** “Organization Dashboard — 1 organization connected”; ALEC card shows **7 Sites / 15 Buildings / 9 Floors / 276 Rooms / 1115 Devices**, Synced/Active, with **Edit Hierarchy Names**. Title renders fully (finding #6 re-confirmed).
- **AC-07 (tenant seeded roles) — NOT VERIFIABLE from Super Admin portal:** the authenticated `GET /api/roles` returns only **2 platform roles** (`QA E2E Platform Role`, `Super Admin`); no tenant-tier roles are returned (even with `?tier=tenant`). Tenant roles are org-scoped and would require **org-admin access** to ALEC (which currently has **no admin**). Flagged as a **verification gap**, not a confirmed defect.
- **Data note:** the earlier `@example.com` invite attempt (mail 500) still left an **INVITED** user whose password email can never be delivered — worth confirming whether such records should be rolled back.
