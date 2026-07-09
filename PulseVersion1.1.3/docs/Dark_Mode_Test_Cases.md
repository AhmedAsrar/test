# Pulse v1.1.2 — Dark Mode · Manual Test Cases

- **Control:** Dark Mode toggle (sidebar rail — moon / sun icon)
- **Scope:** global (available on every page; not a route)
- **Persistence:** `localStorage.theme` (`"light"` | `"dark"`) + `<html class="light|dark">`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/dark-mode.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> The Dark/Light palettes come from **Settings › Theme Colors** (Light bg `#eceef2`,
> Dark bg `#15191c`). This toggle only flips *which* palette is active.

---

## 1. Toggle behaviour

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| DM-01 | P | Observe the default on a fresh session | Light mode — `<html class="light">`, page bg `#eceef2`, rail shows a **moon** icon | ✅ |
| DM-02 | P | Click the **moon** toggle | Switches to Dark — `<html class="dark">`, page bg `#15191c`, icon becomes a **sun** | ✅ |
| DM-03 | P | Confirm persistence key | `localStorage.theme === "dark"` | ✅ |
| DM-04 | P | Click the **sun** toggle | Returns to Light — `<html class="light">`, `localStorage.theme === "light"`, icon back to moon | ✅ |
| DM-05 | P | Observe the transition | Colours change smoothly with no flashing / broken contrast | Manual |

## 2. Scope & persistence

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| DM-06 | P | Enable Dark, then navigate to another module (e.g. Asset Management) | Dark mode stays applied app-wide | ✅ |
| DM-07 | E | Enable Dark, then reload the page | Dark mode is retained after reload | ✅ |
| DM-08 | P | Enable Dark, open several pages (dashboard, alarms, reports, settings) | All render correctly in Dark mode | Manual |
| DM-09 | E | Enable Dark, log out and log back in | Verify whether the preference survives a new session (per-browser `localStorage`) | Manual |
| DM-10 | P | Toggle repeatedly (spam-click) | Ends in a consistent state matching the icon; no stuck/half state | Manual |

## 3. Visual correctness (Dark mode)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| DM-11 | P | Inspect text contrast in Dark | Headings/body/caption remain legible (uses Dark typography palette) | Manual |
| DM-12 | P | Inspect cards / sidebar / charts in Dark | Backgrounds, borders and chart colours adapt to Dark | Manual |
| DM-13 | P | Inspect severity badges in Dark | Success/Critical/Major/Minor/Warning colours still distinguishable | Manual |
| DM-14 | E | Open a modal / dropdown / date-picker in Dark | Overlays also render in Dark (no light-on-light or white flashes) | Manual |
| DM-15 | E | Images / logos with transparency in Dark | No unreadable dark-on-dark assets | Manual |

## 4. Interaction with Theme Colors

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| DM-16 | P | In Settings › Theme, note "Editing Light/Dark Mode Colors" | The toggle selects which of those two palettes is live | Manual |
| DM-17 | P | Customise Dark palette in Theme → Save → toggle Dark | The customised Dark colours are applied | Manual |
| DM-18 | E | Reset theme to default → toggle Dark | Default Dark palette (`#15191c` bg …) applies | Manual |

## 5. Robustness

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| DM-19 | E | Manually set `localStorage.theme = "dark"` then load the app | App honours the stored preference (loads in Dark) | Manual |
| DM-20 | N | Set `localStorage.theme` to a junk value | App falls back gracefully (defaults to Light) | Manual |
| DM-21 | P | No console errors when toggling | Toggle is clean | Manual |

---

### Findings / observations captured during this pass

- The toggle is **global and persistent** — it sets `<html class>` and `localStorage.theme`, and the choice survives navigation and reload (verified).
- The icon reflects the *target* action: **moon** in Light (→ switch to Dark), **sun** in Dark (→ switch to Light).
- Dark mode reuses the **Dark palette from Theme Colors** (independent of the toggle); customising the Dark palette there changes what this toggle shows.
- ✅ **Environment left in Light mode** after this pass.
- Deep visual QA of every page/overlay in Dark mode is best done manually (DM-11–DM-15) — automation asserts the mode switch + persistence, not per-pixel contrast.
