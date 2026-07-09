# Pulse v1.1.2 — Screen Resolution / Responsive · Test Cases

- **Scope:** the deep-tested pages (those with a test-case doc / screenshots)
- **Environment:** `https://test.alt-pulse.com/` · Build **1.1.2_TEST** · Organization Admin
- **Automated coverage:** `tests/responsive.spec.ts` (authenticated pages) + `tests/responsive.anon.spec.ts` (Login)
- **Result:** ✅ **78/78 passed** — no page-level horizontal overflow at any tested resolution.

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
>
> **Method:** each page is loaded at every resolution, allowed to hydrate, then
> checked for **page-level horizontal overflow** (`document.documentElement.scrollWidth − clientWidth ≤ 2px`).
> Inner scroll containers (tables, tab strips, maps, alarm lists) are allowed —
> only the `<html>` overflowing the viewport is a failure. A **full-page
> screenshot** is attached per page × resolution in the Playwright HTML report
> (`playwright-report/`) for visual review.

---

## Resolutions under test

| # | Label | Size | Represents |
|---|-------|------|-----------|
| 1 | FHD | **1920×1080** | Full-HD desktop / external monitor |
| 2 | Laptop | **1440×900** | MacBook / large laptop |
| 3 | Laptop | **1366×768** | Most common Windows laptop |
| 4 | Desktop | **1280×720** | Minimum desktop (suite default) |
| 5 | Tablet L | **1024×768** | iPad landscape |
| 6 | Tablet P | **768×1024** | iPad portrait |
| 7 | Mobile | **390×844** | iPhone 12 / modern phone |

## Pages under test

Login · Dashboard · Asset Management · Overview Map · Org Overview · Building
Overview · AI Reports · Alarm Center · Talk to Building · Profile · Theme Settings.

---

## 1. Layout integrity (per resolution)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| RES-01 | P | Load each page at **1920×1080** | Renders fully; no horizontal page scrollbar | ✅ |
| RES-02 | P | Load each page at **1440×900** | No horizontal overflow | ✅ |
| RES-03 | P | Load each page at **1366×768** | No horizontal overflow | ✅ |
| RES-04 | P | Load each page at **1280×720** | No horizontal overflow | ✅ |
| RES-05 | P | Load each page at **1024×768** (tablet L) | No horizontal overflow; content reflows | ✅ |
| RES-06 | E | Load each page at **768×1024** (tablet P) | No horizontal overflow; content stacks/reflows | ✅ |
| RES-07 | E | Load each page at **390×844** (mobile) | No page-level horizontal overflow | ✅ |

## 2. Visual review (screenshots — manual)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| RES-08 | P | Open the HTML report, view each attached screenshot | No clipped text, overlapping elements or unreadable areas | Manual |
| RES-09 | P | Header / KPI tiles at small widths | Wrap or shrink gracefully (no truncation of numbers) | Manual |
| RES-10 | P | Sidebar rail at each resolution | Collapsed rail + hover-expand still usable | Manual |
| RES-11 | P | Data tables / alarm lists at ≤1024 | Scroll **inside** their container, not the page | ✅ (page-overflow guard) |
| RES-12 | P | Charts / maps at small widths | Resize to fit their card | Manual |
| RES-13 | E | Modals / dropdowns / date-pickers at ≤768 | Open within the viewport (not off-screen) | Manual |

## 3. Interaction at small resolutions (manual)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| RES-14 | P | Tap/click primary actions at 1024/768 | All controls reachable and clickable | Manual |
| RES-15 | E | Settings pages (Profile/Theme) at ≤768 | Usable (release note flags Settings as "not fully responsive" — verify) | Manual |
| RES-16 | E | Overview Map / 3D at ≤768 | Map controls still operable | Manual |
| RES-17 | E | Rotate tablet (landscape↔portrait) | Layout adapts without breakage | Manual |

---

### Findings / observations captured during this pass

- ✅ **No page-level horizontal overflow** was found on any of the 11 pages at any of the 7 resolutions (1920 → 390). The app is responsive at the document level; wide content (tables, tab strips, maps) is contained in inner scroll areas rather than breaking the page.
- Deep **visual** correctness at tablet/mobile widths (spacing, wrapping, control placement, modal positioning) is best reviewed manually against the attached report screenshots (RES-08–RES-17); the release note flags **Settings** pages as not fully responsive — worth a focused manual look.
- Screenshots for every page × resolution are attached in the Playwright HTML report for sign-off.
