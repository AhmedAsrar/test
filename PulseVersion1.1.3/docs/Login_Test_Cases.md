# Pulse v1.1.2 — Login · Manual Test Cases

- **Page:** Login
- **URL:** `https://test.alt-pulse.com/login`
- **Title:** `Pulse | Login`
- **Reached by:** unauthenticated visit, or after **Logout** / session expiry
- **Credentials used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/login.anon.spec.ts` (auth) + `tests/login-deep.anon.spec.ts` (shell / toggle / navigation)

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.

---

## 1. Page shell & branding

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-01 | P | Open `/login` | Title `Pulse \| Login`; two-panel layout (brand left, sign-in right) | ✅ |
| LGN-02 | P | Left panel headline | **Unified Building Operations Platform** + tagline "Buildings that learn. Spaces that adapt." | ✅ |
| LGN-03 | P | Feature highlights | AI-Powered Energy Optimization · Unified Building Dashboard · Enterprise Security & Compliance · Talk to Your Building · Digital Twin (each with an icon + blurb) | ✅ |
| LGN-04 | P | Brand logo | PULSE logo shown | Manual |
| LGN-05 | P | Footer | `© 2026 Pulse. All rights reserved.` | ✅ |
| LGN-06 | P | Right card | "Welcome back" + "Sign in to your account to continue" | ✅ |
| LGN-07 | P | Security note | "Protected by enterprise-grade encryption" | ✅ |

## 2. Form fields

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-08 | P | Email field | Label "Email address", placeholder `you@company.com`, `type=email` | ✅ |
| LGN-09 | P | Password field | Label "Password", `type=password` (masked) | ✅ |
| LGN-10 | P | Password show/hide | Eye icon toggles the password to plain text and back (icon flips eye ↔ eye-off) | ✅ |
| LGN-11 | P | Sign In button | Primary "Sign In" button visible | ✅ |
| LGN-12 | P | Forgot Password link | "Forgot Password?" link present (→ `/forget-password`) | ✅ |
| LGN-13 | E | Autocomplete | Email/password use `autocomplete="off"` | Manual |

## 3. Authentication (positive)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-14 | P | Valid credentials → Sign In | Authenticates; lands on `/` (Portfolio Dashboard) | ✅ |
| LGN-15 | P | After login | `jwt_token` stored in `localStorage`; personalised greeting shown | ✅ |
| LGN-16 | P | Press **Enter** in a field | Submits the form (same as clicking Sign In) | ✅ |

## 4. Authentication (negative / validation)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-17 | N | Valid email + wrong password | Error "Invalid email or password."; stays on `/login` | ✅ |
| LGN-18 | N | Non-existent account | Same "Invalid email or password." error | ✅ |
| LGN-19 | N | Failed attempt | No token stored | ✅ |
| LGN-20 | N | Password case-sensitivity (correct pw upper-cased) | Rejected | ✅ |
| LGN-21 | E | Submit both fields empty | Inline "Email is required" + "Password is required"; no submit | ✅ |
| LGN-22 | E | Submit with empty password | "Password is required" inline | ✅ |
| LGN-23 | N | Malformed email (`not-an-email`) | Native `type=email` validation blocks (typeMismatch) | ✅ |
| LGN-24 | E | Leading/trailing spaces in email | Verify trim behaviour / rejection | Manual |

## 5. Security & robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-25 | E | SQL-injection style input (`admin' OR '1'='1`) | No authentication; stays on `/login`; no token | ✅ |
| LGN-26 | E | Excessively long input (300+ chars) | Handled without breaking; auth error | ✅ |
| LGN-27 | N | XSS payload in email (`<script>…`) | Not executed; treated as invalid credentials | Manual |
| LGN-28 | E | Reload with no session | Stays on `/login` | ✅ |
| LGN-29 | N | Deep-link a protected route while logged out | Redirects to `/login` | ✅ (anon sweep) |
| LGN-30 | E | Rapid repeated failed logins | No lockout bypass / consistent error (note any rate-limit behaviour) | Manual |

## 6. Forgot Password navigation

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| LGN-31 | P | Click **Forgot Password?** | Navigates to `/forget-password` (title `Pulse \| Forget Password`), email field shown | ✅ |
| LGN-32 | P | On reset page, click **Sign In** | Returns to `/login` | ✅ |
| LGN-33 | P | Submit a reset request with a valid email | Confirmation / reset email flow (verify messaging) | Manual |
| LGN-34 | N | Submit reset with a malformed email | Validation blocks | Manual |

---

### Findings / observations captured during this pass

- The password field has a working **show/hide toggle** (clickable eye icon → toggles `type` password ↔ text; icon flips eye ↔ eye-off).
- **Enter** submits the form from either field.
- The **Forgot Password** flow routes to a dedicated `/forget-password` page (same brand layout) with a "Sign In" link back.
- Auth errors are generic ("Invalid email or password.") — good practice (no user-enumeration hint).
- Fields use `autocomplete="off"`.
