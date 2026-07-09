# Pulse — Bug Report · Version 1.1.3

| | |
|---|---|
| **Product / Build** | Pulse **v1.1.3** (`1.1.3_TEST`) |
| **Environment** | https://test.alt-pulse.com/ |
| **Role tested** | Organization Admin (`orgadmintest@alt-pulse.com`) |
| **Test method** | Playwright MCP — deep page-by-page functional + responsive pass |
| **Report date** | 2026-07-06 (updated 2026-07-09) |
| **Open bugs** | 20 (2 fixed) |

**Severity key:** 🔴 High · 🟠 Medium · 🟡 Low

---

## Summary

| ID | Title | Module / Page | Severity | Status |
|----|-------|---------------|:--------:|:------:|
| [BUG-1](#bug-1--ai-reports-scope-selector-has-no-organizations-option) | AI Reports scope selector has no "Organizations" option | AI Reports (`/reports`) | 🟠 Medium | Open |
| [BUG-2](#bug-2--total-energy-consumption-is-inconsistent-across-pages-and-vs-the-ai-agent) | "Total Energy Consumption" is inconsistent across pages (and vs the AI agent) | Org Overview / Dashboard / Overview Map / AI Chat | 🟠 Medium | Open |
| [BUG-3](#bug-3--chat-composer-sends-whitespace-only-messages) | Chat composer sends whitespace-only messages | Talk to Building (`/ai-chat`) | 🟡 Low | Open |
| [BUG-4](#bug-4--notifications-module-is-not-implemented) | Notifications module is not implemented (WIP placeholder) | Notifications (`/notifications`) | 🟠 Medium | Open |
| [BUG-5](#bug-5--all-alarm-filter-chip-is-styled-inconsistently) | "All" alarm-filter chip is styled inconsistently with the severity chips | Org Overview → Active Alarms & Issues | 🟡 Low | Open |
| [BUG-6](#bug-6--create-role-fails-with-400-invalid-organizationid-blocks-onboarding) | Create Role fails (400 "Invalid organizationId") — blocks the whole onboarding flow, with no error shown to the user | Super Admin IAM — Create Role (`/settings/roles/create`) | 🔴 High | ✅ Fixed |
| [BUG-7](#bug-7--edit-role-does-not-pre-populate-the-role-tier) | Edit Role does not pre-populate the Role Tier (Name & Permissions do pre-populate) | Super Admin IAM — Edit Role (`/settings/roles/edit`) | 🟠 Medium | Open |
| [BUG-8](#bug-8--invite-user-fails--userregister-blocked-by-cors-silent-failure) | Invite User fails — `/api/user/register` blocked by CORS, with no error shown to the user | Super Admin IAM — Create User (`/settings/users/create`) | 🔴 High | ✅ Fixed |
| [BUG-9](#bug-9--thingsboard-session-not-established-on-refresh--401--invalid-username-and-password-popup) | After org sync, refreshing the page throws an "invalid username and password" popup — ThingsBoard telemetry calls return 401 (no valid TB session) | Org / SI Dashboards (live telemetry) — ThingsBoard (`pulse.alec.ae`) | 🔴 High | Open |
| [BUG-10](#bug-10--platform-tier-user-is-shown-no-organization-access-despite-global-access) | Platform-tier user (global access) is shown "No Organization Access" and empty dashboards, though the backend returns the full hierarchy | Tenant app (Dashboard / Asset / Map / Reports) for a platform-tier user | 🔴 High | Open |
| [BUG-11](#bug-11--device-turn-offremote-control-button-is-always-clickable-and-can-fail-with-failed-to-send-command) | Device "Turn Off" / remote-control button is always clickable and can fail with "Failed to send command" (and doesn't update state) | Device detail — real-time monitoring (`/systemintegrator/devices`) | 🟠 Medium | Open |
| [BUG-12](#bug-12--acknowledge-button-stays-enabled-after-an-alarm-is-acknowledged) | Alarm-details "Acknowledge" button stays enabled/clickable after acknowledging (should disable/grey out or disappear); status stays "ACTIVE UNACK" | Alarm Center (`/alarms`) — Alarm Details card | 🟠 Medium | Open |
| [BUG-13](#bug-13--maximized-performance-card-is-overlaid-by-the-right-side-panels-ai-insights-etc) | Maximizing a performance card (Portfolio / Building / Floor) doesn't cover the page — the right-side panels (AI Insights, IEQ, Weather, Alarms) overlay/bleed through it | Overview Map (`/overview-map`) — performance cards | 🟠 Medium | Open |
| [BUG-14](#bug-14--left-side-dashboard-disappears-after-maximizing-and-closing-a-performance-card) | After maximizing then closing a floor/room performance card, the left-side dashboard disappears and never returns (not even on hover) | Overview Map (`/overview-map`) — performance cards | 🟠 Medium | Open |
| [BUG-15](#bug-15--maximized-floorroom-analytics-card-is-unreadable-in-light-mode-transparent-background) | Maximized floor/room analytics card is unreadable in **light mode** (transparent background — map bleeds through); readable in dark mode | Overview Map (`/overview-map`) — maximized analytics card | 🟠 Medium | Open |
| [BUG-16](#bug-16--room-detail-page-crashes-this-page-couldnt-load--react-error-310) | Opening a room from the building/floor drill-down crashes the page ("This page couldn't load") — React error #310 (hooks violation) | Site visualization — room detail (`/site/#/…/<room>`) | 🔴 High | Open |
| [BUG-17](#bug-17--permission-matrix-shows-duplicate-seeded-roles-one-set-per-organization) | Permission Matrix shows **duplicate** seeded roles (Organization Admin, Security, Executive, ESG Manager, Facility Manager appear once per org) with no org disambiguation; role count inflated | Permission Matrix (`/settings/roles/permission-matrix`) | 🟠 Medium | Open |
| [BUG-18](#bug-18--broken-access-control-org-admin-can-open-the-super-admin-permission-matrix-by-direct-url) | **Broken access control (systemic)** — an Org Admin (Settings hidden from nav) can open most Super-Admin pages by direct URL (Permission Matrix, Role Management, Workflow, Users, SI Org Dashboard); only Audit Log is guarded | Super-Admin Settings routes + `GET /api/roles/permission-matrix` | 🔴 High | Open |
| [BUG-19](#bug-19--settingsprofile-header-is-not-responsive-on-mobile-cramped-avatar--name) | Settings/Profile header doesn't stack on mobile — avatar + name/email stay in a horizontal row and get cramped/near-overlapping at narrow widths | Settings — Profile (`/settings/profile`) | 🟡 Low | Open |
| [BUG-20](#bug-20--ai-chatbot--notification-cards-are-clipped--not-responsive-at-mobile-320px) | AI Chatbot rich-content cards (Energy/Water/Cost KPIs, title) and notification alarm cards are clipped/misaligned at mobile 320px — values unreadable | Global — PULSE AI Chatbot + Notifications overlay | 🟠 Medium | Open |
| [BUG-21](#bug-21--create-user-wizard-stepper-labels-crowd-and-buttons-misalign-at-mobile-320px) | Create User (Invite User) wizard — stepper labels crowd/overlap (“RESOURCE SCOPE” touches “REVIEW”) and the action buttons wrap to misaligned rows at 320px | Settings — Create User (`/settings/users/create`) | 🟡 Low | Open |
| [BUG-22](#bug-22--scoped-user-can-retrieve-the-full-unscoped-hierarchy-via-apihierarchyfull-treedata) | **Broken access control** — a resource-scoped user (scope = one site) receives the **entire unscoped hierarchy** (all orgs/sites/devices) from `GET /api/hierarchy/full-tree/data`; scope is enforced only client-side | Backend — `GET /api/hierarchy/full-tree/data` | 🔴 High | Open |

---

## BUG-1 — AI Reports scope selector has no "Organizations" option

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (functional gap) |
| **Module / Page** | AI Reports — AI Performance Report (`/reports`) |
| **Area** | Top-right scope selector dropdown |
| **Steps to reproduce** | 1. Log in as Organization Admin. 2. Open **AI & Intelligence → AI Reports** (`/reports`). 3. Click the top-right scope selector (e.g. "ALEMCO Head Office ▾"). |
| **Expected** | Ability to switch scope across **Organizations → Sites → Buildings** (or at least an "Organizations" tab to pick another organization). |
| **Actual** | The dropdown shows only **Sites** and **Buildings** tabs of the **current** organization (ALEC). There is **no "Organizations" tab**, so a report cannot be generated for a different organization. |
| **Related known issue** | Release notes: "Support for multiple organizations is still under development." — this is the user-facing symptom on the AI Reports page. |
| **Status** | Open |

**Screenshot** — the open selector shows only **SITES / BUILDINGS** (no Organizations):

![BUG-1 — AI Reports scope selector shows only Sites and Buildings, no Organizations](bug-screenshots/bug1-reports-selector-no-organizations.png)

---

## BUG-2 — "Total Energy Consumption" is inconsistent across pages (and vs the AI agent)

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (data accuracy / trust) |
| **Module / Page** | Org Overview vs Dashboard vs Overview Map vs Talk to Building (`/ai-chat`) |
| **Steps to reproduce** | 1. Note the **"Total Energy Consumption"** tile on `/org-overview` (Live). 2. Compare it with the same tile on `/` (Dashboard) and `/overview-map`. 3. Ask the AI agent "total energy consumption for the organization right now" and compare. |
| **Expected** | The "Total Energy Consumption" figure should be **consistent across pages** for the same organization/time, and the AI's answer should reconcile with (or clearly reference the same window as) the on-screen tile. |
| **Actual** | The tile reports **different values across modules/loads** for the same org: **1480.6**, **3544.5 / 3685.1**, **4114.2**, **5746.30**, and **11778.50 kWh** were all observed. The AI agent answered **139.4 kWh** ("current hour", summing only sites with a current reading — it flagged WYNN as stale and Ras Al-Khaimah / ICAD as missing). None of these reconcile. |
| **Notes** | Two sub-issues: (a) the UI tile's aggregation window/definition appears to differ per page (or is a live value with no stated window); (b) the AI interprets "total energy consumption" as the **current hour**, not the cumulative figure shown on screen. The AI's transparency about stale/missing sources is a positive. |
| **Status** | Open — verify the metric definition/window with the dev team |

**Screenshot** — Org Overview "Total Energy Consumption" tile (one of several differing values):

![BUG-2 — Total Energy Consumption tile on Org Overview](bug-screenshots/bug2-energy-tile-orgoverview.png)

---

## BUG-3 — Chat composer sends whitespace-only messages

| Field | Detail |
|-------|--------|
| **Severity** | 🟡 Low (input validation) |
| **Module / Page** | Talk to Building (`/ai-chat`) |
| **Steps to reproduce** | 1. Open `/ai-chat`. 2. Type **only spaces** (e.g. `"   "`) into the composer. 3. Observe the send button. 4. Click send. |
| **Expected** | A whitespace-only message should be treated as empty — the send button stays **disabled** and nothing is submitted. |
| **Actual** | With an **empty** composer the send button is correctly **disabled**, but typing **only spaces enables** the send button and clicking it **submits a blank message** to the agent (verified: outgoing message count went 20 → 21). |
| **Notes** | The composer detects "empty" but does not **trim** whitespace before enabling submit. Minor, but it pollutes the conversation and wastes an agent round-trip. |
| **Status** | Open |

**Screenshot** — composer contains only spaces, yet the send button is enabled (purple):

![BUG-3 — whitespace-only text enables the send button](bug-screenshots/bug3-chat-whitespace-send-enabled.png)

---

## BUG-4 — Notifications module is not implemented

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (missing feature) |
| **Module / Page** | Notifications (`/notifications`, sidebar **bell**) |
| **Steps to reproduce** | 1. Click the **bell** icon in the sidebar (or open `/notifications`). |
| **Expected** | A notifications view — a list of notifications with read/unread state, mark-as-read / clear actions, filtering, and a titled page. |
| **Actual** | The route renders only a bare **"Work in Progress...."** placeholder. No notification list, no actions, no filters, no preferences, and the document **title is empty**. |
| **Notes** | The route **is** protected (anonymous → `/login`) and stable across reloads — the feature simply isn't built yet in 1.1.3. |
| **Status** | Open — feature incomplete |

**Screenshot** — `/notifications` renders only the placeholder:

![BUG-4 — Notifications page shows a Work in Progress placeholder](bug-screenshots/bug4-notifications-wip.png)

---

## BUG-5 — "All" alarm-filter chip is styled inconsistently

| Field | Detail |
|-------|--------|
| **Severity** | 🟡 Low (UI / visual consistency) |
| **Module / Page** | Org Overview (`/org-overview`) → **Active Alarms & Issues** filter row |
| **Steps to reproduce** | 1. Open `/org-overview` (Live). 2. Scroll to **Active Alarms & Issues**. 3. Compare the **(N) ALL** chip with the **Critical / Major / Minor / Warning** chips. |
| **Expected** | All five filter chips share the same shape/outline — same border, border-radius and padding — so the row looks uniform. |
| **Actual** | The **ALL** chip is built with a different component (the generic `Badge`, `variant=default`) than the severity chips (custom spans), so it renders with a visibly different outline: border-width **0.8px** + `ring-1 ring-offset-1` (severity = **0px**, no ring); border-radius **4px** `rounded-sm` (severity = **6px** `rounded-main`); vertical padding **4px** `py-1` (severity = **2px** `py-0.5`). Its corners are squarer and it carries a thin ring the others lack. |
| **Fix suggestion** | Render all five chips with the same shared component/classes — give **ALL** the severity styling (`rounded-main`, `py-0.5`, no `border`/`ring`), or standardise all onto one Badge variant. |
| **Status** | Open |

**Screenshot** — the **(59) ALL** chip has a boxed outline the severity pills don't:

![BUG-5 — All chip outlined differently from the severity chips](bug-screenshots/bug5-alarm-filter-all-inconsistent.png)

---

## BUG-6 — Create Role fails with 400 "Invalid organizationId" (blocks onboarding)

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (blocks the onboarding happy-path) |
| **Module / Page** | Super Admin IAM — Create Role (`/settings/roles/create`), build 1.1.3_TEST |
| **Steps to reproduce** | 1. Log in as **Super Admin** on the empty onboarding env (0 orgs). 2. Create Role → Step 1: name `QA E2E Platform Role`, **Role Tier = Platform**. 3. Step 2: grant permissions (e.g. Select All on *Monitor*). 4. Step 3: click **Create Role**. |
| **Expected** | A **Platform-tier** (Pulse-internal) role is created — platform roles are organization-agnostic and shouldn't require an `organizationId`. |
| **Actual** | `POST /api/roles` returns **400 Bad Request** with body **`{"error":"Invalid organizationId"}`**. The request payload sends **`"organizationId": ""`** (empty) for a platform-tier role. The role is **not** created. Because no org exists yet in the onboarding state, there is no org id to supply — so **the first platform role can never be created**, which **blocks AC-02/AC-04/AC-05 and the entire onboarding flow**. |
| **Secondary issue** | **Silent failure** — the 400 produces **no user-facing toast/error**; the user is left on the Review step with no feedback (only a console/network error). |
| **Evidence** | `POST /api/roles` → 400; request `{"roleName":"QA E2E Platform Role","tier":"platform","personaType":"primary","organizationId":"","permissions":["energy:view", …]}`; response `{"error":"Invalid organizationId"}`. A **draft** save (`POST /api/roles/draft`) succeeds (200) — only the final activation fails. |
| **Fix suggestion** | For **platform-tier** roles, omit / null the `organizationId` on the client and relax the backend validation so it isn't required for platform roles; also surface the API error to the user (toast) instead of failing silently. |
| **Reported by** | QA E2E happy-path · 2026-07-06 |
| **Status** | ✅ **Fixed / Verified 2026-07-07** — `POST /api/roles` now returns **201 Created** for a platform role; the payload still sends `organizationId:""` but the backend now stores `organizationId: null` and the role is created (`isActive:true, isDraft:false`). Verified the new role appears in Role Management and is immediately assignable in the Invite-User dropdown. *(Minor residual: after a successful create the wizard does not auto-redirect to the role list.)* |

**Screenshot** — stuck on the Review step after the silent 400 (original defect):

![BUG-6 — Create Role 400 Invalid organizationId](bug-screenshots/bug6-create-role-400-invalid-orgid.png)

---

## BUG-7 — Edit Role does not pre-populate the Role Tier

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (data-integrity / usability) |
| **Module / Page** | Super Admin IAM — Edit Role (`/settings/roles/edit?id=…`), build 1.1.3_TEST |
| **Steps to reproduce** | 1. Log in as **Super Admin**. 2. Role Management → **Edit** (pencil) an existing role (e.g. a Platform-tier role). 3. Observe Step 1 **"Identify the Role"**. |
| **Expected** | All previously-saved fields pre-populate — including **Role Tier** — so the admin can review/save without re-entering data. |
| **Actual** | **Role Name** and **Description** pre-populate correctly, and (on Step 2) the **permission toggles pre-populate exactly as saved** (verified *Monitor 16/16*). **But the Role Tier dropdown resets to "Select a tier…" (`value=""`)**. Because tier is a required field, **Next is blocked** until the admin re-selects it, and there is a **risk of accidentally changing the tier** on save. |
| **Evidence** | On `/settings/roles/edit?id=…`: `input[name=roleName].value = "QA E2E Platform Role 2"`, `input[name=description].value` populated, but `select[name=tier].value = ""` ("Select a tier…"). After manually re-selecting *Platform*, Step 2 correctly showed **16/16** on the Monitor category. |
| **Fix suggestion** | Bind the tier `<select>` to the loaded role's `tier` value on edit-form hydration (same as name/description). |
| **Reported by** | QA E2E happy-path · 2026-07-07 |
| **Status** | Open |

---

## BUG-8 — Invite User fails — `/api/user/register` blocked by CORS (silent failure)

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (blocks the onboarding happy-path — no user can be invited/created) |
| **Module / Page** | Super Admin IAM — Create/Invite User (`/settings/users/create` → `/review`), build 1.1.3_TEST |
| **Steps to reproduce** | 1. Log in as **Super Admin**. 2. User Management → **Invite User**. 3. Step 1 (Identity): fill Full Name *(letters only)*, Employee ID, Email. 4. Step 2 (Resource Scope): pick a role (e.g. `QA E2E Platform Role 2`), **Select All** scope. 5. Review → click **Finalize & Create User**. |
| **Expected** | The user is created / invited (`POST /api/user/register` succeeds) and appears in User Management as **Invited / Pending**. |
| **Actual** | The browser **blocks `POST https://test.be.alt-pulse.com/api/user/register` with a CORS error** — *"No 'Access-Control-Allow-Origin' header is present on the requested resource"* → the fetch rejects with `TypeError: Failed to fetch`. The user is **not** created and the wizard stays on the Review step. |
| **Secondary issue** | **Silent failure** — no user-facing toast/error is shown (same pattern as BUG-6); only console/network errors reveal the failure. |
| **Evidence** | Console: `Access to fetch at 'https://test.be.alt-pulse.com/api/user/register' from origin 'https://test.alt-pulse.com' has been blocked by CORS policy`. Attempted request body: `{"name":"QA Automation Invitee","email":"qa.e2e.invitee+002@example.com","designation":"QA Tester","employeeId":"EMP-QA-002","department":"Quality Assurance","role":"QA E2E Platform Role 2","resourceScope":{"organizations":[],"sites":[],"buildings":[],"floors":[],"rooms":[],"deviceTypes":[]}}` → `TypeError: Failed to fetch`. Note the neighbouring `/api/roles` endpoint returns CORS headers correctly (BUG-6 verified 201), so the misconfiguration is specific to `/api/user/register`. |
| **Fix suggestion** | Add the proper `Access-Control-Allow-Origin` (and preflight `OPTIONS`) headers to the `/api/user/register` endpoint, matching the other `/api/*` routes; also surface the API failure to the user via a toast instead of failing silently. |
| **Observation** | The `resourceScope` arrays were empty in the payload despite clicking **Select All** on the scope tree — worth verifying the scope selection binds to the payload once CORS is fixed. |
| **Reported by** | QA E2E happy-path · 2026-07-07 |
| **Status** | ✅ **Fixed / Verified 2026-07-07** — `POST /api/user/register` now reaches the backend (no CORS block) and returns **201 Created** `{"message":"Registration successful. Please check your email to create your password","userId":"…"}`. The invited user appears in **User Management** as **INVITED** and **Pending Invites** increments; a success toast is shown. *Notes:* (a) with an RFC 2606 reserved domain (e.g. `@example.com`) the backend still creates the user record but returns **500** at the mail-send step (`Recipient address reserved by RFC 2606`) **with no user-facing toast** — the residual silent-failure/rollback concern applies to that error path; (b) `resourceScope` is still sent as empty arrays for a Platform-tier role (scope step is skipped for platform roles). |

**Screenshot** — stuck on the Review step after the blocked `/api/user/register` (silent):

![BUG-8 — Invite User blocked by CORS on /api/user/register](bug-screenshots/bug8-user-register-cors.png)

---

## BUG-9 — ThingsBoard session not established on refresh → 401 / "invalid username and password" popup

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (live telemetry breaks after refresh; user is shown an auth error) |
| **Module / Page** | Live telemetry dashboards (Org / SI dashboards) → org's **ThingsBoard** instance (`https://pulse.alec.ae/api`), build 1.1.3_TEST |
| **Steps to reproduce** | 1. Onboard/sync an organization (ALEC) so its ThingsBoard config is saved. 2. Open a page that renders live telemetry. 3. **Refresh the page.** |
| **Expected** | The app establishes a valid **ThingsBoard session token** (via the configured `authMode: "jwt"` login) and telemetry loads without prompting the user. |
| **Actual** | On refresh, the app calls the org's ThingsBoard telemetry API **directly** with an invalid token and gets **401 Unauthorized**; the resulting ThingsBoard auth failure surfaces to the user as an **"invalid username and password"** popup, and live data fails to load. |
| **Root cause (evidence)** | • **No ThingsBoard token exists** in `localStorage` / `sessionStorage` / cookies after refresh — only the Pulse app's own `jwt_token`/`refresh_token`. • The app sends **Pulse's own JWT** to ThingsBoard: `GET https://pulse.alec.ae/api/plugins/telemetry/ASSET/4efade60-…/values/timeseries?…` → **401**. • Direct replay confirms ThingsBoard rejects it: **no auth** → `{"status":401,"message":"Authentication failed","errorCode":10}`; **with Pulse JWT** → `{"status":401,"message":"Token has expired","errorCode":11}`. • `GET /api/thingsboard/config` returns `authMode:"jwt"` with stored TB credentials, but **no `/api/auth/login` call to `pulse.alec.ae` is made** to exchange them for a TB token before the telemetry requests fire. |
| **Impact** | After any org sync + refresh, live ThingsBoard-backed widgets fail (401) and the user is interrupted with a misleading "invalid username and password" prompt even though their Pulse session is valid. |
| **Fix suggestion** | On app/session bootstrap (and after org sync), perform the ThingsBoard **login/token exchange** using the configured credentials and store/refresh the resulting TB token; attach that TB token (not the Pulse JWT) to `pulse.alec.ae` requests; on a TB 401, silently re-authenticate/refresh instead of showing a credentials popup. |
| **Related security note** | `GET /api/thingsboard/config` returns the org's ThingsBoard **email in plaintext** (`aahamed@alectechnologies.com`) and an **encrypted password** blob to the browser — avoid exposing TB credentials to the client; proxy TB auth server-side. |
| **Reported by** | User-reported · reproduced by QA E2E · 2026-07-07 |
| **Status** | Open |

**Screenshot** — org dashboard context (the 401 auth failure is in the network/console; see evidence above):

![BUG-9 — Org dashboard; ThingsBoard telemetry 401 on refresh](bug-screenshots/bug9-org-dashboard-context.png)

---

## BUG-10 — Platform-tier user is shown “No Organization Access” despite global access

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (a full-access platform user cannot use the app at all) |
| **Module / Page** | Tenant app — Portfolio Dashboard (`/`), Asset Management, Overview Map, Reports, for a **platform-tier** user |
| **Design rule** | Platform-tier roles (e.g. **QA Platform Tester**) are Pulse-internal and have **global access to every organisation, hierarchy and device** — no resource scope needs to be assigned (an empty `resourceScope` is expected and correct for them). |
| **Steps to reproduce** | 1. Have a **platform-tier** user with a platform role and an **empty resource scope** (e.g. `aahamed+10@alectechnologies.com`, role *QA Platform Tester*). 2. Log in. 3. Open the Portfolio Dashboard and the other pages. |
| **Expected** | The user sees **all** organisations / sites / buildings / devices (global access) — e.g. the onboarded **ALEC** org with its 7 sites / 15 buildings / 1115 devices. |
| **Actual** | The Portfolio Dashboard shows **“No Organization Access — You don’t have any access for the organization. Please contact your admin.”** Asset Management shows **“0 devices across 0 sites · 0 buildings / No equipment data”**; Overview Map shows **SITES 0 / BUILDINGS 0 / FLOORS 0 / ROOMS 0** with all tiles `--`; Reports is stuck on **“Loading…”**. Navigation is stripped to just `/`. |
| **Root cause (evidence)** | The failure is **client-side**: with this user’s token, `GET /api/hierarchy/full-tree/data` returns **200 with the full ALEC tree** (≈346 KB, contains ALEC) — the backend correctly grants global access. But the UI gates on `resourceScope` / `pulse-organizationId` being non-empty and, finding them empty, renders the “No Organization Access” empty state instead of treating a platform-tier user as having access to everything. (`localStorage.pulse-resourceScope = {organizations:[],…,deviceTypes:{}}`, `pulse-organizationId = ""`.) |
| **Fix suggestion** | For platform-tier users, treat an empty `resourceScope` as **“all access”**: hydrate the org/hierarchy context from `/api/hierarchy/full-tree/data` (or default-select an organisation) rather than showing “No Organization Access”; drive the gate off the user’s tier/permissions, not off a populated `resourceScope`. |
| **Reported by** | User-clarified expected behaviour · reproduced by QA · 2026-07-07 |
| **Status** | Open |

**Screenshot** — platform user (QA Platform Tester) blocked with “No Organization Access”:

![BUG-10 — Platform user shown No Organization Access](bug-screenshots/bug10-platform-user-no-org-access.png)

---

## BUG-11 — Device “Turn Off” / remote-control button is always clickable and can fail with “Failed to send command”

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (control UX / reliability — misleading control that errors or no-ops) |
| **Module / Page** | Device detail — real-time monitoring (`/systemintegrator/devices/?type=Lights&device=…`), e.g. **COO/CFO Office 1 (R)** — LIGHTING |
| **Steps to reproduce** | 1. Open a Lighting device’s real-time monitoring page. 2. Hover / click the **Turn Off** button. |
| **Expected** | When the command cannot be reliably issued (device not remotely controllable / no valid control session / insufficient rights), the **Turn Off** button should be **disabled / not clickable** (e.g. `not-allowed` cursor), so the user can’t trigger a command that will fail. On success the device state and button label should update (ON → OFF / “Turn On”). |
| **Actual** | The **Turn Off** button is **always enabled and clickable** (`disabled=false`, `pointer-events:auto`, `cursor:pointer`, `opacity:1`). Clicking it can pop up **“Failed to send command”**. When it does return HTTP 200, the light state does **not** change — it stays **State ON** and the button stays **“Turn Off”**, so the command is ineffective either way. |
| **Evidence** | Click issues `POST https://pulse.alec.ae/api/plugins/telemetry/ASSET/50ab4d80-…/attributes/SHARED_SCOPE` with body `{"lightState":"off"}`. Observed **200** (empty response) with **no state change** in the UI; the reported **“Failed to send command”** popup occurs when the underlying ThingsBoard call fails (intermittent, correlates with the stale-TB-session issue in **BUG-9**). Writing a **shared attribute** is not an RPC device command, so the physical device isn’t actually toggled. |
| **Fix suggestion** | Gate the control button on the device’s controllability + a valid control session + the user’s remote-control permission: disable (non-clickable, `not-allowed` cursor, tooltip) when a command can’t be sent. Issue an actual device command/RPC (not just a shared-attribute write), await the result, surface success/error clearly, and reflect the new state (flip ON→OFF / button label) only on confirmed success. |
| **Reported by** | User-reported (screenshot) · reproduced by QA · 2026-07-08 |
| **Status** | Open |

**Screenshot** — the always-enabled **Turn Off** button on the device monitoring page (user capture showed the “Failed to send command” popup):

![BUG-11 — Turn Off button always clickable](bug-screenshots/bug11-turnoff-clickable.png)

---

## BUG-12 — “Acknowledge” button stays enabled after an alarm is acknowledged

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (state consistency / allows duplicate actions) |
| **Module / Page** | Alarm Center (`/alarms`) → **Alarm Details** card (e.g. *Power Factor Failure* on `DB-2803-Pantry`, WARNING) |
| **Steps to reproduce** | 1. Open the Alarm Center and select an alarm. 2. Click **Acknowledge** — the **Alarm Details** card pops up. 3. Click **Acknowledge** on the card. |
| **Expected** | The alarm is acknowledged: an acknowledge confirmation appears (top-right), the **Acknowledge** button becomes **disabled / greyed-out (or disappears)** so it can’t be clicked again, and the alarm **STATUS** updates from **ACTIVE UNACK** to an acknowledged state (e.g. **ACTIVE ACK**). |
| **Actual** | After acknowledging, the button label changes from **“Acknowledge”** to **“Acknowledged”** but it **remains enabled and clickable** (still highlighted/purple, not greyed out), so the user can click it repeatedly. The **STATUS** field still shows **ACTIVE UNACK** on the card, so the acknowledged state isn’t reflected. |
| **Evidence** | User-provided before/after screenshots: *before* — button “Acknowledge”, STATUS ACTIVE UNACK; *after click* — button “Acknowledged” (still enabled/purple), STATUS still ACTIVE UNACK. *(Could not be live-reproduced at review time — 0 active alarms at the org scope; behaviour confirmed from the captures.)* |
| **Fix suggestion** | On a successful acknowledge, **disable** (or hide) the Acknowledge button and set a non-interactive “Acknowledged” state (greyed, `not-allowed` cursor); update the card **STATUS** to the acknowledged value; and guard against duplicate acknowledge requests. |
| **Reported by** | User-reported (screenshots) · 2026-07-08 |
| **Status** | Open |

---

## BUG-13 — Maximized performance card is overlaid by the right-side panels (AI Insights, etc.)

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (UI layering / readability) |
| **Module / Page** | Overview Map (`/overview-map`) — Portfolio / Building / Floor **Performance** card |
| **Steps to reproduce** | 1. Open the Overview Map for an org with data. 2. Open a performance card (Portfolio Performance, or drill into a **building** / **floor** from the ranking). 3. Click the card’s **maximize / full-screen** (⤢) control. |
| **Expected** | The maximized card renders as a full, **opaque** overlay (with a backdrop) that sits **above** every other panel, so its content is fully readable. |
| **Actual** | The maximized card does **not** cover the page — the right-hand panels (**AI Insights / AI Score**, **IEQ Score**, **Weather**, **Active Alarms**, **Compliance**) and the bottom tiles/equipment bar **bleed through and overlay on top of** the maximized card, so its right side is visually obscured. |
| **Evidence** | Reproduced on `/overview-map` (Org Admin): maximizing the **Portfolio Performance** card leaves the IEQ Score (80%), Weather (39.1°C), Active Alarms (72) and Compliance panels showing over the card. Matches the user report where the **AI Insights** card overlapped a maximized **Floor Performance** card. |
| **Fix suggestion** | Render the maximized card in a proper modal/overlay layer with an opaque background and a higher `z-index` than the dashboard side-panels (and/or a backdrop that hides them); ensure the maximized card occupies the full container so no underlying panel remains visible. |
| **Reported by** | User-reported (screenshot) · reproduced by QA · 2026-07-08 |
| **Status** | Open |

**Screenshot** — maximized Portfolio Performance card with the right-side panels (IEQ / Weather / Alarms / AI Insights) overlaying it:

![BUG-13 — Maximized performance card overlaid by side panels](bug-screenshots/bug13-perf-card-overlay.png)

---

## BUG-14 — Left-side dashboard disappears after maximizing and closing a performance card

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (UI state — loses a panel with no recovery) |
| **Module / Page** | Overview Map (`/overview-map`) — drill-down performance cards (building → floor → room analytics) |
| **Steps to reproduce** | 1. Open the Overview Map and drill into a **building**, then a **floor** (and room), so the left-side dashboard cards (floor/room analytics: temperature, humidity, CO₂, occupancy) are shown. 2. Open the performance / analytics card and click **maximize** (⤢). 3. Click **close** (×) on the card. |
| **Expected** | Closing the (maximized) card returns to the previous view with the **left-side dashboard still present**. |
| **Actual** | After **maximize → close**, the **left-side dashboard disappears entirely** and does **not** come back — hovering over the left edge (where it should reappear) does nothing. The user is left with no way to get the panel back short of reloading / re-navigating. |
| **Evidence** | User-reported with screenshot (floor/room drill-down: left panel showing *Breakout*, *Manager Office 02/04* room cards). During QA repro the drill-down and card maximize/close mechanics were confirmed on `/overview-map`; the left dashboard is the floor/room analytics cards panel (see context screenshot). The disappearance is triggered specifically by the **maximize-then-close** sequence at the floor/room analytics level. |
| **Fix suggestion** | On card close, restore the previous layout state (re-show the left-side dashboard); ensure the maximize action doesn’t unmount/hide the side panel or leave its visibility flag stuck off, and that the hover-reveal trigger is re-armed after close. |
| **Reported by** | User-reported (screenshot) · 2026-07-08 |
| **Status** | Open |

**Screenshot** — the left-side dashboard (floor/room analytics cards) that should remain after closing the card:

![BUG-14 — Left-side dashboard that disappears after maximize+close](bug-screenshots/bug14-left-dashboard-context.png)

---

## BUG-15 — Maximized floor/room analytics card is unreadable in light mode (transparent background)

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (readability — content unusable in the default theme) |
| **Module / Page** | Overview Map (`/overview-map`) — maximized floor/room **analytics** card (e.g. *ABS Office → ROOM ANALYTICS → Comfort*: Average Temperature, Average Humidity, Room Temperature Regulation) |
| **Steps to reproduce** | 1. In **light mode** (the default), open the Overview Map and drill to a **floor / room** analytics card. 2. Click **maximize** (⤢). |
| **Expected** | The maximized card has an **opaque background** so its content (Average Temperature, Average Humidity, Room Temperature Regulation charts) is clearly readable. |
| **Actual** | In **light mode** the maximized card background is **transparent** — the 3D map behind bleeds through and the Average-Temperature / Average-Humidity / Room-Temperature-Regulation cards are washed out and hard to read. Switching to **dark mode** renders the same card with an **opaque dark background** and it is clearly readable. |
| **Evidence** | User-reported light-vs-dark screenshots of the same maximized *ABS Office — ROOM ANALYTICS* card (light = washed-out / see-through; dark = clear). Confirmed the app defaults to **light mode** (`<html class="light">`). Same underlying transparent-overlay cause as **BUG-13**, surfaced here specifically as a light-theme contrast failure. |
| **Fix suggestion** | Give the maximized card an **opaque themed background** (solid surface colour) in **both** themes — the light-theme surface token is evidently transparent/mis-set; use the same opaque-overlay + backdrop fix as BUG-13 and verify contrast in light mode. |
| **Related** | **BUG-13** (maximized card overlay / bleed-through). |
| **Reported by** | User-reported (light/dark screenshots) · 2026-07-08 |
| **Status** | Open |

---

## BUG-16 — Room detail page crashes (“This page couldn’t load”) — React error #310

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (hard crash — room detail is completely inaccessible) |
| **Module / Page** | Site / building visualization — room detail (`/site/#/<site>/<building>/<floor>/<room>`) |
| **Steps to reproduce** | 1. Open the building visualization and select a building (e.g. **ALEMCO Head Office**). 2. On the floor-selection page, select a **floor** (e.g. **Ground Floor**). 3. In the rooms list, click a **room** (e.g. **DIC Server Room**). |
| **Expected** | The room detail / real-time monitoring page loads. |
| **Actual** | The app **crashes to the browser’s “This page couldn’t load — Reload to try again, or go back”** error page. The room route (`…/<floor>/<room>`) never renders. |
| **Root cause (evidence)** | Console throws **`Minified React error #310`** (“Rendered fewer hooks than expected” — a **React Hooks order violation**, typically an early `return` before a hook) in the room-detail component, which unmounts/crashes the React tree → the blank/error page. Reproduced on `/site/#/…` (Org Admin): clicking **DIC Server Room** appended the room id and rendered `“This page couldn’t load”`. (A `wss://pulse.alec.ae/api/ws` WebSocket-closed warning also appears but is not the crash cause.) |
| **Fix suggestion** | Fix the hooks violation in the room-detail component — ensure all hooks run unconditionally on every render (no early `return`/branching before hooks, consistent hook count); add an error boundary around the room view so a render error degrades gracefully instead of crashing the whole page. |
| **Reported by** | User-reported (screenshot) · reproduced by QA · 2026-07-08 |
| **Status** | Open |

**Screenshot** — the room detail route crashing with “This page couldn’t load”:

![BUG-16 — Room detail page crash](bug-screenshots/bug16-room-page-crash.png)

---

## BUG-17 — Permission Matrix shows duplicate seeded roles (one set per organization)

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (data clarity — confusing, indistinguishable duplicate columns) |
| **Module / Page** | Permission Matrix (`/settings/roles/permission-matrix`) |
| **Steps to reproduce** | 1. Log in as **Super Admin**. 2. Settings → **Permission Matrix**. 3. Scroll the role columns across the top. |
| **Expected** | Each role appears **once** (or is clearly **labelled by organization**), so the matrix is readable and the role count is accurate. |
| **Actual** | Seeded system roles are **duplicated** — **Organization Admin ×3, Security ×3, Executive ×3, ESG Manager ×3, Facility Manager ×3** (plus System Integrator User/Admin ×2, Viewer ×2, Super Admin ×2). The columns are **indistinguishable** (same name, no org label), and the header count is inflated to **“28 roles”** when there are only ~14 unique role names. |
| **Root cause (evidence)** | `GET /api/roles/permission-matrix` returns **28** roles; the three `Organization Admin` entries are `isSystemRole: true` with **different `organizationId`s** (`6a448f43…`, `6a425590…`, `6a2ba847…`). The five tenant-seeded roles are created **per organization**, and the matrix lists every record without de-duplicating by name or labelling the owning organization. |
| **Fix suggestion** | In the Permission Matrix, either **group/de-duplicate** identical seeded system roles into a single column, or **label each column with its organization** (e.g. “Organization Admin · ALEC”) and/or add an **organization filter**; base the “N roles” count on the de-duplicated/visible set. |
| **Reported by** | User-reported · reproduced by QA · 2026-07-09 |
| **Status** | Open |

**Screenshot** — duplicate role columns (Organization Admin / Security / Executive / ESG Manager / Facility Manager repeated):

![BUG-17 — Permission Matrix duplicate seeded roles](bug-screenshots/bug17-duplicate-roles.png)

---

## BUG-18 — Broken access control: Org Admin can open the Super-Admin Permission Matrix by direct URL

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (security — OWASP A01 Broken Access Control / missing function-level authorization) |
| **Module / Page** | Permission Matrix page (`/settings/roles/permission-matrix`) and endpoint `GET /api/roles/permission-matrix` |
| **Steps to reproduce** | 1. Log in as **Org Admin** (`orgadmintest@alt-pulse.com`) — the Settings section is **not** shown in the navigation (`accessLevel = "building"`, nav = Dashboard / Asset / Map / Reports only). 2. Manually navigate to `https://test.alt-pulse.com/settings/roles/permission-matrix/`. |
| **Expected** | A non-Super-Admin should be **blocked** (redirect / “not authorized”) from the Permission Matrix, and the API should return **401/403**. |
| **Actual** | The page **loads the full matrix** — **“28 roles · 30 modules”** — exposing **all roles across every organisation and the platform** (including **Super Admin**, **System Integrator Admin/User**, and other orgs’ seeded roles). The backend `GET /api/roles/permission-matrix` also returns **200 with 28 roles** for the Org Admin’s token. (`GET /api/roles` → 200/20 and `GET /api/user/all` → 200 for the same token as well.) |
| **Impact** | Access is only enforced by **hiding the nav link**, not by guarding the route or the API. Any authenticated lower-privileged user can enumerate the platform’s roles, permission model, and cross-organisation structure by visiting the URL directly. |
| **Systemic scope (tested as Org Admin 2026-07-09)** | The gap is **not limited to the Permission Matrix** — most Super-Admin routes load fully by direct URL, while only **Audit Log** is correctly guarded (returns the app’s **“403 — Access Denied”** page). This proves the guard **exists** but is **inconsistently applied**: <br>• `/settings/roles/permission-matrix` — ❌ loads (full matrix, 28 roles across all orgs + platform) <br>• `/settings/roles` — ❌ loads (Role Management, **33 roles**, “Create New Role”) <br>• `/settings/roles/workflow` — ❌ loads (Workflow Management — role hierarchy builder) <br>• `/settings/users` — ❌ loads (User Management; org-scoped, 1 user) <br>• `/systemintegrator` — ❌ loads (Organization Dashboard, “Add Organization”) <br>• `/settings/audit-log` — ✅ **403 Access Denied** (correctly guarded) |
| **Fix suggestion** | Apply the **same guard that already protects Audit Log** to every Super-Admin route (Permission Matrix, Role Management, Workflow, Users, System Integrator) — both the **client route** and the **server APIs** (`/api/roles/permission-matrix`, `/api/roles`, `/api/user/all`, workflow/SI endpoints) must verify Super-Admin tier and return **403** otherwise. Do not rely on nav-hiding for access control. |
| **Reported by** | QA (tested as Org Admin per request) · 2026-07-09 |
| **Status** | Open |

**Screenshot** — the full Permission Matrix loaded while logged in as **Org Admin** (Settings hidden from nav, yet reachable by URL):

![BUG-18 — Org Admin can open the Permission Matrix by direct URL](bug-screenshots/bug18-orgadmin-matrix-access.png)

---

## BUG-19 — Settings/Profile header is not responsive on mobile (cramped avatar + name)

| Field | Detail |
|-------|--------|
| **Severity** | 🟡 Low (responsive UI polish — content still readable) |
| **Module / Page** | Settings — **Profile** (`/settings/profile`) |
| **Steps to reproduce** | 1. Open **Settings → Profile**. 2. Narrow the viewport to a mobile width (≤ ~360 px, e.g. 320×858). 3. Observe the profile header card (avatar + name + email). |
| **Expected** | On mobile the header should **stack** (avatar above a centred name/email) or otherwise reflow so the text isn’t cramped. |
| **Actual** | The header stays a **horizontal `flex-direction: row`** at all widths, so the avatar remains on the left and the name/email are squeezed into a **~110 px column** beside it (`name` starts at x≈136 regardless of viewport). The name **“Organization Admin” wraps to two lines** tight against the avatar and the email can wrap awkwardly — looking cramped / near-overlapping on small screens. |
| **Evidence** | Measured at 320 px and 280 px: the header row is `display:flex; flex-direction:row` (never switches to column); the text column stays ~109–129 px wide and `name.left ≈ 136` at both widths (fixed avatar). No page-level horizontal overflow. |
| **Fix suggestion** | Add a responsive breakpoint so the profile header **stacks vertically** (`flex-col`, centred) below ~`sm`, or reduce the avatar size / allow the text to use full width; ensure adequate spacing so the name/email never touch the avatar. |
| **Reported by** | User-reported (320 px screenshot) · reproduced by QA · 2026-07-09 |
| **Status** | Open |

**Screenshot** — the Profile header at 320 px width (avatar + name/email cramped in a horizontal row):

![BUG-19 — Profile header not responsive on mobile](bug-screenshots/bug19-profile-header-responsive.png)

---

## BUG-20 — AI Chatbot & notification cards are clipped / not responsive at mobile 320px

| Field | Detail |
|-------|--------|
| **Severity** | 🟠 Medium (data unreadable on mobile — the rich-content cards clip their labels/values) |
| **Module / Page** | Global overlays — **PULSE AI Chatbot** (n8n-chat widget) and the **Notifications** panel (bell), on any page (reproduced on `/settings/roles/permission-matrix`) |
| **Steps to reproduce** | 1. Set the viewport to **320 px** (mobile). 2. Open the **PULSE AI Chatbot** (purple button, bottom-right) — with an energy-summary reply showing. 3. Also open the **Notifications** bell. |
| **Expected** | The chatbot’s rich-content cards and the notification alarm cards should **reflow to fit 320 px** — labels and values fully readable, header title not truncated. |
| **Actual** | Inside the chatbot, the **Total Energy / Water / Cost** KPI cards render in a fixed narrow 3-column row that’s **too small at 320 px**, so the labels are truncated (“Energy Consu…”, “Water Consu…”) and the **values are clipped** (“**1930**” instead of **19306.20 kWh**, “**42.0**” instead of 42.08 m³) — the data is unreadable. The header title **“PULSE AI Chatbot”** is visually truncated/crowded against the maximize/close controls. In the **Notifications** panel the alarm cards are clipped on the right (device/originator names cut off, e.g. “Device ‘USMDB-DC…’”). |
| **Evidence** | The full values exist in the DOM (`19306`, `42.08`) but are **visually cut by fixed-width, `overflow:hidden` card containers** at 320 px. Reproduced at 320×858. |
| **Fix suggestion** | Make the chatbot rich-content cards responsive — wrap/stack the KPI cards (or let them flex to full width) below ~`sm`, and remove fixed widths that clip content; allow the header title to shrink/wrap. Apply the same reflow to the notification alarm cards so device/originator text isn’t truncated. |
| **Reported by** | User-reported (320 px screenshots) · reproduced by QA · 2026-07-09 |
| **Status** | Open |

**Screenshot** — the AI Chatbot at 320 px: the Energy/Water/Cost KPI cards clip their labels and values (“1930”, “42.0”) and the title is crowded:

![BUG-20 — AI Chatbot cards clipped at 320px](bug-screenshots/bug20-chatbot-320.png)

---

## BUG-21 — Create User wizard stepper labels crowd and buttons misalign at mobile 320px

| Field | Detail |
|-------|--------|
| **Severity** | 🟡 Low (responsive UI polish — stepper labels hard to read; buttons wrap awkwardly) |
| **Module / Page** | Settings — **Create User / Invite User** wizard (`/settings/users/create`) |
| **Steps to reproduce** | 1. Set the viewport to **320 px**. 2. Open **Create User** (Invite User). 3. Look at the **stepper** (01 IDENTITY – 02 RESOURCE SCOPE – 03 REVIEW) and the action buttons at the bottom. |
| **Expected** | The three step labels fit with clear spacing (or reflow / shorten / hide on mobile), and the action buttons align on a tidy row/stack. |
| **Actual** | The step labels are **too wide for 320 px and crowd together** — **“RESOURCE SCOPE” nearly touches “REVIEW”** (rendering as “RESOURCE SCOPEREVIEW”, only a ~12 px gap) so they read as run-together / unreadable. The action buttons **wrap to misaligned rows**: *Save as Draft* sits on one row while *Cancel* and *Review the Resource Scope* sit on another, rather than a clean aligned layout. |
| **Evidence** | Measured at 320×858: step labels IDENTITY (16–75), RESOURCE SCOPE (127–227), REVIEW (239–289) — only **12 px** between RESOURCE SCOPE and REVIEW; buttons at `y≈1136` (*Save as Draft*) vs `y≈1190–1194` (*Cancel* / *Review the Resource Scope*). No page-level horizontal overflow. |
| **Fix suggestion** | Make the stepper responsive below ~`sm` — shorten/stack/hide the step text labels (or show only the active step’s label), and lay the wizard action buttons out in a single full-width stacked column so they align cleanly. |
| **Reported by** | User-reported (320 px screenshot) · reproduced by QA · 2026-07-09 |
| **Status** | Open |

**Screenshot** — the Create User stepper at 320 px: “RESOURCE SCOPE” crowds “REVIEW”:

![BUG-21 — Create User stepper labels crowd at 320px](bug-screenshots/bug21-createuser-stepper-320.png)

---

## BUG-22 — Scoped user can retrieve the full unscoped hierarchy via `/api/hierarchy/full-tree/data`

| Field | Detail |
|-------|--------|
| **Severity** | 🔴 High (security — OWASP A01 Broken Access Control / IDOR — cross-organisation data exposure) |
| **Module / Page** | Backend endpoint `GET /api/hierarchy/full-tree/data` (consumed by Dashboard / Asset Management / Overview Map) |
| **Test user** | **Test A** (`aahamed+21@alectechnologies.com`), role **ESG Manager**, **resource scope = ALEC → ALEC DIC YARD only**, device-type filter = 5 categories. Created 2026-07-09. |
| **Steps to reproduce** | 1. Log in as the scoped user **Test A**. 2. Call `GET https://test.be.alt-pulse.com/api/hierarchy/full-tree/data` with that user's `jwt_token` (`Authorization: Bearer <token>`). |
| **Expected** | The API should return **only in-scope data** — the single site **ALEC DIC YARD** (1 organisation, 1 site) — and filter out everything outside the user's resource scope. |
| **Actual** | The API returns **200** with the **entire unscoped tree**: **3 organisations (ALEC, DREC, STRIVE)**, **9 sites**, and **1,143 devices** — including whole organisations the user has no relationship to (DREC, STRIVE) and 8 sites outside the assigned scope (Khazna Elysium Data Center, MARINA PLAZA, ICAD Warehouse, Jebali Ali Camps, Ras Al-Khaimah Camps, WYNN, Al Nahda, …). For the in-scope site alone the payload exposes **513 devices across 8 device types**, ignoring the 5-type device filter. |
| **Impact** | The **resource scope and device-type filter are enforced only in the client UI** — the UI correctly shows just 1 site / 24 devices / 2 types, but the raw API hands a scoped user the full multi-organisation topology, device inventory, and ThingsBoard entity IDs. Any scoped user can read out-of-scope (and cross-tenant) data directly via the API, defeating the whole purpose of resource scoping. Same class as BUG-10 / BUG-18. |
| **Evidence** | Verified 2026-07-09 with Test A's token: `status 200`, `organizations = 3`, `sites = 9`, `devices = 1143`; UI (same user) shows Sites 1 / Buildings 2 / Devices 24 / types {ACREL AC METERS, Air Quality} only. See evidence capture below. |
| **Fix suggestion** | Enforce resource scope **server-side**: `/api/hierarchy/full-tree/data` (and any other hierarchy/telemetry endpoints) must filter the returned tree to the caller's assigned organisations/sites/buildings and apply the device-type filter, based on the authenticated user's scope — never return org/site/device data outside scope. Do not rely on the client to hide out-of-scope data. |
| **Reported by** | QA (scoped-user verification per request) · 2026-07-09 |
| **Status** | Open |

**Screenshot** — scoped user **Test A** (scope = ALEC DIC YARD only) receives all 3 organisations / 9 sites / 1,143 devices from the API:

![BUG-22 — Scoped user retrieves full unscoped hierarchy from the API](bug-screenshots/bug22-scoped-user-fulltree-api.png)
