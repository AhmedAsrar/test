# Pulse v1.1.2 — Settings › Profile · Manual Test Cases

- **Page:** Settings › Profile
- **URL:** `https://test.alt-pulse.com/settings/profile`
- **Title:** `Pulse | Profile` · **Heading:** signed-in user's name (`Organization Admin`)
- **Reached by:** sidebar **Settings** group → **Profile**
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/profile-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> The Profile page is **mostly read-only** — the account detail fields cannot be
> edited, and there is no change-password or logout control in the content. The
> **only** interactive control is the avatar **"Change profile picture"** button.

---

## 1. Navigation & page shell

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| PRO-01 | P | Open the sidebar **Settings** group | Submenu lists Profile · Theme · Users · Roles · Permissions · Workflows | Manual |
| PRO-02 | P | Click **Profile** | Loads `/settings/profile`, title `Pulse \| Profile` | ✅ |
| PRO-03 | P | Observe the header | Avatar (initials) + user name **Organization Admin** + email | ✅ |
| PRO-03a | P | Observe the avatar | A **"Change profile picture"** button overlays the avatar (only editable control on the page) | ✅ |
| PRO-04 | P | Observe the status badges | **Organization Admin** · **Active** · **building** | ✅ |
| PRO-05 | E | Reload the page | Returns to the profile with the same data | Manual |
| PRO-06 | P | Footer | `v1.1.2_TEST \| © 2026` | ✅ |
| PRO-07 | N | Visit `/settings/profile` while logged out | Redirects to `/login` | ✅ (access-control sweep) |

## 2. Account Details card

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| PRO-08 | P | Observe **ACCOUNT DETAILS** | Card is present with 6 fields | ✅ |
| PRO-09 | P | **Email** | `orgadmintest@alt-pulse.com` | ✅ |
| PRO-10 | P | **Role** | `Organization Admin` | ✅ |
| PRO-11 | P | **Access Level** | `building` | ✅ |
| PRO-12 | P | **Organization** | `ALEC` | ✅ |
| PRO-13 | P | **Last Login** | Date-time value; format is **locale-dependent** — `M/D/YYYY, h:mm:ss AM/PM` (US) or `dd/mm/yyyy, HH:MM:SS` (UK) | ✅ |
| PRO-14 | P | **Member Since** | Date value; locale-dependent (`6/16/2026` US / `16/06/2026` UK) | ✅ |
| PRO-15 | P | Cross-check values with `localStorage` | Access level matches `pulse-accessLevel` (`building`); org matches `pulse-organizationId` | Manual |
| PRO-16 | P | Confirm fields are read-only | No edit / save / update / change-password / logout button beside the account fields | ✅ |
| PRO-16a | P | Click **Change profile picture** | Opens an avatar upload/picker (the one editable action) | Manual |

## 3. Recent Activity feed

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| PRO-17 | P | Observe **RECENT ACTIVITY** panel | Right-column feed of recent actions | ✅ |
| PRO-18 | P | Observe an activity row | Icon + action title + description + relative timestamp (`1d ago`, `4d ago`, `15d ago`) | ✅ |
| PRO-19 | P | Observe activity types | Saved registration draft · Saved role draft · Created a workflow · Created a role · Activated a user · Deactivated a user · Registered a user | ✅ |
| PRO-20 | P | Verify ordering | Entries are newest-first (ascending "… ago") | Manual |
| PRO-21 | P | Read an entry's detail | e.g. `Workflow created for role Organization Admin`, `User "Testuser" activated by Organization Admin`, `Created role "QAReadOnlyTest"` | Manual |

## 4. Recent Activity scroll behaviour *(focus of this pass)*

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| PRO-22 | P | Inspect the feed container | It is an **independent scroll container** (`overflow-y-auto`, `max-h-[420px]`); content height (~1550px) exceeds the visible 420px | ✅ |
| PRO-23 | P | Scroll the feed down | Only the **panel** scrolls; the rest of the page (header, Account Details) stays fixed | ✅ |
| PRO-24 | P | Scroll to the bottom | Reaches the last (oldest) entry; scrollbar at max | ✅ |
| PRO-25 | E | Scroll the panel while page is at top | Page `scrollY` stays `0` — inner and outer scroll are decoupled | ✅ |
| PRO-26 | E | Scroll back to the top | Returns to the newest entry (`scrollTop = 0`) | ✅ |
| PRO-27 | E | Scroll to the very bottom repeatedly | Feed does **not** lazy-load / paginate more rows — it shows a fixed "recent" set (~20 items) | ✅ |
| PRO-28 | P | Use mouse wheel inside vs outside the panel | Wheel over the feed scrolls the feed; wheel elsewhere scrolls the page | Manual |
| PRO-29 | E | Very long feed on a short viewport | Panel keeps its 420px cap and scrolls internally; page remains usable | Manual |

## 5. Responsiveness & robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| PRO-30 | E | Narrow the browser / mobile width | Layout reflows (known limitation: Settings pages "not fully responsive" per release notes) | Manual |
| PRO-31 | E | Zoom to 150% | Content remains legible; feed still scrolls | Manual |
| PRO-32 | P | Navigate away and back (Profile → Users → Profile) | Data re-renders correctly each time | Manual |

---

### Findings / observations captured during this pass

- **Profile is mostly read-only** — account fields (name/email/role/org/dates) cannot be edited and there is no change-password or logout here; the **only** interactive control is the avatar **"Change profile picture"** button.
- **Recent Activity is independently scrollable** (`max-h-[420px]`, `overflow-y-auto`) — inner scroll is decoupled from the page scroll; the page itself only grows slightly (≈825px) beyond the viewport.
- **The feed is a fixed "recent" set (~20 entries)** — scrolling to the bottom does **not** lazy-load older history, so there is no way to page through the full audit trail from this view.
- **Date formatting is locale-dependent** — renders `M/D/YYYY` (e.g. `7/3/2026`) in a US locale and `dd/mm/yyyy` (e.g. `03/07/2026`) in a UK locale; activity timestamps are relative ("Nd ago").
- Section headings render in Title Case in the DOM ("Account Details", "Recent Activity") and are visually upper-cased via CSS.
