# Pulse v1.1.2 — Logout · Manual Test Cases

- **Control:** Logout (bottom of the sidebar rail)
- **Scope:** global (available on every authenticated page; not a route)
- **Behaviour:** direct (no confirmation) — clears auth tokens and redirects to `/login`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/logout.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

---

## 1. Core logout flow

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LO-01 | P | Observe the control | "Logout" at the bottom of the rail (log-out arrow icon collapsed; labelled when expanded) | Manual |
| LO-02 | P | Click **Logout** | Immediately logs out — **no confirmation dialog** — and redirects to `/login` | ✅ |
| LO-03 | P | Observe the destination | `/login`, title `Pulse \| Login`, login form (email + password) shown | ✅ |
| LO-04 | P | Inspect `localStorage` after logout | `jwt_token`, `refresh_token`, `tb_jwt_token` and all `*_expiration` keys are **removed** | ✅ |
| LO-05 | P | Confirm no session remains | `jwt_token === null`; no auth keys left | ✅ |

## 2. Post-logout protection

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LO-06 | N | After logout, deep-link to a protected route (e.g. `/asset-management`) | Redirects to `/login` | ✅ |
| LO-07 | E | After logout, press the browser **Back** button | Does not restore an authenticated view; stays on / returns to `/login` | ✅ |
| LO-08 | N | After logout, manually re-enter a protected URL | Redirects to `/login` | ✅ (LO-06) |
| LO-09 | E | Open a second tab, log out in the first | The second tab loses access on its next navigation | Manual |

## 3. Preferences & re-login

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LO-10 | P | Inspect UI prefs after logout | Non-auth prefs (theme, font scale, dark mode, org id) are **retained** in `localStorage` | ✅ (theme) |
| LO-11 | P | Log back in after logout | Valid credentials authenticate and land on the dashboard | Manual |
| LO-12 | P | Retained theme/dark/font after re-login | Previously chosen UI preferences still apply | Manual |
| LO-13 | E | Log out, then log in as a different user | New user's scope/permissions apply (no stale data from the previous session) | Manual |

## 4. Robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LO-14 | P | No console errors on logout | Clean logout | Manual |
| LO-15 | E | Logout while on a deep sub-page (e.g. a device detail) | Still redirects cleanly to `/login` | Manual |
| LO-16 | E | Logout with a slow network | Tokens cleared client-side; redirect completes | Manual |
| LO-17 | N | Token already expired, then click Logout | Still lands on `/login` without error | Manual |

---

### Findings / observations captured during this pass

- Logout is a **direct** action — there is **no confirmation prompt** before ending the session.
- It clears **all auth tokens** (app `jwt_token`/`refresh_token` and ThingsBoard `tb_jwt_token` + every `*_expiration`), then redirects to `/login`.
- After logout, protected routes and the browser **Back** button both resolve to `/login` — no authenticated shell leaks.
- **Non-auth UI preferences persist** (theme preset, dark mode, font scale, org id) — reasonable, as they are not part of the session.
