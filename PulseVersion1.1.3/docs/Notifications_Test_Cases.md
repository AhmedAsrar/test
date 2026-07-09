# Pulse v1.1.2 — Notifications · Manual Test Cases

- **Page:** Notifications
- **URL:** `https://test.alt-pulse.com/notifications`
- **Title:** *(empty)* · **Heading:** `Work in Progress....`
- **Reached by:** sidebar **bell** icon
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/notifications-deep.spec.ts` (+ anon redirect via `access-control.anon.spec.ts`)

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> ⚠️ **Feature status:** In the 1.1.2 build the Notifications page is a **bare
> "Work in Progress...." placeholder** — no notification list, mark-as-read,
> filtering or preferences exist yet. See the finding below (captured as a bug
> candidate).

---

## 1. Route & shell

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| NTF-01 | P | Navigate to `/notifications` | Route loads; primary heading **"Work in Progress...."** | ✅ |
| NTF-02 | P | Observe the document title | Currently **empty** (no `Pulse \| Notifications` title set) | Manual |
| NTF-03 | P | Observe the page body | Only the placeholder text; no other content | ✅ |
| NTF-04 | P | Observe the footer | `v1.1.2_TEST \| © 2026` | ✅ |
| NTF-05 | E | Reload the page | Stays on `/notifications`, still authenticated, placeholder re-renders | ✅ |
| NTF-06 | P | Direct deep-link to `/notifications` | Placeholder renders | ✅ |

## 2. Navigation (sidebar bell)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| NTF-07 | P | Click the **bell** icon in the sidebar rail | Navigates to `/notifications` (WIP placeholder) | Manual |
| NTF-08 | P | Observe the bell in a collapsed rail | Bell icon is visible; a red status dot may appear near the logo (unrelated global indicator) | Manual |
| NTF-09 | E | Click the bell from a collapsed rail | Collapsed rail icons require the rail to be hovered/expanded before they navigate (documented UX behaviour) | Manual |

## 3. Absence of feature UI (current state)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| NTF-10 | P | Look for a notification list | **None** — no notification rows are shown | ✅ |
| NTF-11 | P | Look for actions | **No** "Mark all as read" / "Clear all" / per-item actions | ✅ |
| NTF-12 | P | Look for filters / tabs (All / Unread) | **None** present | ✅ |
| NTF-13 | P | Look for an empty-state ("No new notifications") | Not shown — only the generic "Work in Progress" placeholder | ✅ |
| NTF-14 | P | Look for notification preferences / settings | **None** on this page | Manual |

## 4. Access control & robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| NTF-15 | N | Visit `/notifications` while logged out | Redirects to `/login` | ✅ (anon sweep) |
| NTF-16 | E | Visit an unknown sub-path `/notifications/xyz` | Does not leak an authenticated shell / handled gracefully | Manual |
| NTF-17 | P | No console errors on load | Page loads cleanly | Manual |

---

### Findings / observations captured during this pass

- **BUG / GAP — Notifications is not implemented in 1.1.2.** `/notifications` renders only a **"Work in Progress...."** placeholder: there is no notifications list, no mark-as-read / clear, no filtering, no preferences, and the document **title is empty**. The sidebar bell links here. → Capture in the consolidated bug report as a known incomplete module (candidate **BUG-4**).
- The route **is** protected (anonymous visitors are redirected to `/login`) and is stable across reloads.
- Because there is no feature UI, positive/negative/edge coverage is limited to the placeholder shell, routing and route protection; full functional cases should be authored once the feature ships.
