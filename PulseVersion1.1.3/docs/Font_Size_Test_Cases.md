# Pulse v1.1.2 — Font Size (Larger / Smaller) · Manual Test Cases

- **Control:** Font-size slider ("A —●— A") in the sidebar rail
- **Scope:** global (available on every page; not a route)
- **Mechanism:** native `<input type="range">` — **min 80, max 150, step 10, default 100**
- **Effect:** sets root font-size = `16px × scale/100` → scales the whole app (rem-based)
- **Persistence:** `localStorage.pulse-theme-preset` → `state.fontScale`
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/font-size.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> The slider is only visible when the **rail is expanded** (hover the rail, or use
> **Keep open**). The small "A" (left) = smaller, the large "A" (right) = larger.

---

## 1. Control presence & defaults

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-01 | P | Expand the sidebar rail | Font control visible: small **A** · slider · large **A** | ✅ |
| FS-02 | P | Inspect the slider | Native range: `min=80`, `max=150`, `step=10`, value = current scale | ✅ |
| FS-03 | P | Default value on a fresh session | Scale **100** → root font-size **16px** | ✅ |
| FS-04 | E | Collapse the rail | Slider is hidden (only the `text_fields` icon shows) | Manual |

## 2. Enlarging (Larger)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-05 | P | Drag the slider toward the large **A** (max 150) | App typography enlarges; root font-size **24px** (16 × 1.5); scale **150** | ✅ |
| FS-06 | P | Set an intermediate large value (e.g. 130) | Root font-size **20.8px** (16 × 1.3); scale **130** | ✅ |
| FS-07 | P | Observe headings, tables, cards, sidebar | All text scales up proportionally (rem-based), layout still usable | Manual |
| FS-08 | E | Max out at 150 | Cannot exceed 150; text remains readable / no overflow breakage | ✅ (clamp) |

## 3. Shrinking (Smaller)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-09 | P | Drag the slider toward the small **A** (min 80) | App typography shrinks; root font-size **12.8px** (16 × 0.8); scale **80** | ✅ |
| FS-10 | P | Observe dense views (tables, alarm list) at 80 | Text smaller but legible; no clipping | Manual |
| FS-11 | E | Min out at 80 | Cannot go below 80 | ✅ (clamp) |

## 4. Stepping & bounds

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-12 | E | Set a non-step value (e.g. 123) | Snaps to the nearest step of 10 (120 / 130) | ✅ |
| FS-13 | N | Attempt a value above 150 (e.g. via keyboard/programmatic) | Clamped to **150** | ✅ |
| FS-14 | N | Attempt a value below 80 | Clamped to **80** | ✅ |
| FS-15 | P | Keyboard: focus slider, press ↑/→ and ↓/← | Increments/decrements by the step (10) | Manual |

## 5. Persistence & scope

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-16 | E | Change the scale, then reload | Scale is retained after reload (persisted in `fontScale`) | ✅ |
| FS-17 | P | Change the scale, navigate to another module | New scale applies app-wide | Manual |
| FS-18 | P | Reset the slider to 100 | App returns to default 16px | ✅ |
| FS-19 | E | Change the scale, log out and back in | Verify whether preference survives a new session (per-browser `localStorage`) | Manual |

## 6. Interaction with other theme settings

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| FS-20 | P | Change font size, then toggle Dark mode | Font scale persists across the light/dark switch | Manual |
| FS-21 | P | `fontScale` shares the theme store with the active preset / font family | Changing scale does not reset colours or the font family | Manual |
| FS-22 | P | No console errors while sliding | Control is clean | Manual |

---

### Findings / observations captured during this pass

- The font control is a **native range** (min 80, max 150, step 10) — accessible and clamps automatically at the bounds.
- It scales the app **globally** by setting the root font-size to `16px × scale/100`; because the app is rem-based, all typography scales proportionally.
- The scale is **persisted** (`pulse-theme-preset.state.fontScale`) and survives reload; it lives in the same store as the theme preset and font family.
- The slider is **only rendered when the rail is expanded** (hover / Keep open).
- ✅ **Environment left at the default scale (100 / 16px)** after this pass.
