# Pulse v1.1.2 — Settings › Theme Colors · Manual Test Cases

- **Page:** Settings › Theme Colors
- **URL:** `https://test.alt-pulse.com/settings/theme-settings`
- **Title:** `Pulse | Theme Settings` · **Heading:** `Theme Colors`
- **Reached by:** sidebar **Settings** group → **Theme**
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/theme-settings-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> ⚠️ **Persistence caution:** the theme is stored in `localStorage`
> (`pulse-theme-preset` → `activePresetId`). **Save & Apply**, **Reset All + save**
> and **Import** change the applied theme. Automation is **non-persisting** (never
> saves) and always restores edits + asserts the preset stays `default`; the
> persisting actions below are **Manual** and, if exercised, must be followed by
> restoring the **default** preset.

---

## 1. Page shell & controls

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-01 | P | Open Settings → **Theme** | Loads `/settings/theme-settings`, title `Pulse \| Theme Settings`, heading **Theme Colors** | ✅ |
| THM-02 | P | Read the subtitle | "Customize your brand colors for both light and dark modes. Changes are applied separately to each theme…" | ✅ |
| THM-03 | P | Observe the mode tabs | **Light Mode** / **Dark Mode** | ✅ |
| THM-04 | P | Observe the top-right controls | **Import** · **Export** · **Reset All** | ✅ |
| THM-05 | P | Observe the footer actions | **Preview Dashboard** · **Save & Apply** | ✅ |
| THM-06 | P | Observe the section groups | Brand colours (top) · **Typography** · **Severity Badges** | ✅ |
| THM-07 | P | Confirm the starting preset | `localStorage.pulse-theme-preset.activePresetId === "default"` | ✅ |
| THM-08 | P | Footer | `v1.1.2_TEST` | Manual |
| THM-09 | N | Visit `/settings/theme-settings` logged out | Redirects to `/login` | ✅ (access-control sweep) |

## 2. Light / Dark palettes

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-10 | P | Observe the editing banner on load | "Editing **Light** Mode Colors" | ✅ |
| THM-11 | P | Click **Dark Mode** | Banner → "Editing **Dark** Mode Colors" | ✅ |
| THM-12 | P | Compare a token across modes | Values differ per mode (e.g. Background `#eceef2` light vs `#15191c` dark) | ✅ |
| THM-13 | P | Click **Light Mode** again | Banner returns to Light; light values restored | ✅ |
| THM-14 | E | Edit a colour in Light, switch to Dark, switch back | Light edits are preserved independently of Dark | Manual |

## 3. Colour tokens (rows)

Brand: **Background** (PAGE BG) · **Card** (CARD BG) · **Sidebar** (SIDEBAR) · **Primary** (ACTIVE TOKEN) · **Purple** (SECONDARY) · **Tertiary** (ACCENT).
Typography: **Primary/Text** (HEADING) · **Secondary/Text** (BODY) · **Muted/Text** (CAPTION).
Severity Badges (BG + Text each): **Success · Critical · Major · Minor · Warning · Indeterminate**.

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-15 | P | Observe a row collapsed | Colour swatch + label + token sub-label + expand chevron | ✅ |
| THM-16 | P | Click a row (e.g. **Background**) | Expands to reveal a native colour swatch + a `#hex or rgba(...)` text field | ✅ |
| THM-17 | P | Read the default value | Valid `#rrggbb` (e.g. Background `#eceef2`, Primary `#5d17ea`) | ✅ |
| THM-18 | P | All brand/typography/severity rows present | 20+ colour tokens across the 3 groups | ✅ |
| THM-19 | P | Collapse the row again | Editor hides | Manual |

## 4. Colour editing & validation

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-20 | P | Type a valid hex (e.g. `#123456`) into a token's hex field | Swatch + live preview update to that colour | ✅ |
| THM-21 | N | Type an invalid value (e.g. `nothex123`) | Ignored — the swatch keeps its last valid colour; nothing breaks | ✅ |
| THM-22 | E | Type an `rgba(...)` value | Accepted per the placeholder `#hex or rgba(...)` (alpha supported) | Manual |
| THM-23 | P | Use the native colour picker swatch | Selecting a colour updates the hex field | Manual |
| THM-24 | P | Edit without saving, then reload | Unsaved edits are discarded; default palette restored | ✅ (preset stays default) |

## 5. Preview

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-25 | P | Click **Preview Dashboard** | Opens a **modal** rendering the dashboard with the (edited) palette applied | ✅ |
| THM-26 | P | Close the preview modal | Returns to the theme editor | ✅ |
| THM-27 | P | Edit a colour then preview | Preview reflects the pending (unsaved) change | Manual |

## 6. Import / Export / Reset (persisting — Manual)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-28 | P | Click **Export** | Downloads the current palette as a file (JSON) | Manual |
| THM-29 | P | Click **Import** → choose an exported file | Loads the palette from the file into the editor | Manual |
| THM-30 | N | Import a malformed / non-theme file | Rejected gracefully with an error, no palette corruption | Manual |
| THM-31 | P | Click **Reset All** | Reverts all tokens to the default palette | Manual |
| THM-32 | P | **Reset All → Save & Apply** | Persists the default palette (`activePresetId: default`) | Manual |

## 7. Save & Apply (persisting — Manual)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| THM-33 | P | Edit a colour → **Save & Apply** | Palette persists to `localStorage`; theme applies app-wide; success toast | Manual |
| THM-34 | P | Reload after saving | Saved palette is retained | Manual |
| THM-35 | E | Restore: **Reset All → Save & Apply** (or re-import default) | App returns to the **default** theme | Manual |
| THM-36 | E | Verify no cross-user leak | Confirm whether the palette is per-browser (localStorage) or org-wide (backend) before saving on shared envs | Manual |

---

### Findings / observations captured during this pass

- **The theme is stored in `localStorage`** (`pulse-theme-preset` → `activePresetId: "default"`, `activeFontId: "jakarta"`, `fontScale: 100`) — appears **per-browser**, but confirm before persisting on a shared environment.
- **Colour edits are live-preview only** — they update the in-session swatch/preview immediately but only persist on **Save & Apply**; reloading discards unsaved edits.
- **Invalid hex is silently ignored** — the native colour swatch keeps its last valid value; there is no explicit inline error message.
- **Light and Dark palettes are edited independently** via the mode tabs (banner shows which one you're editing).
- ✅ **Environment left unchanged:** after this pass the preset is still `default` and Background is still `#eceef2` (verified via reload).
