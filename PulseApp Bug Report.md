# PulseApp Bug Report

| Field | Value |
|---|---|
| **Report title** | Toggle Icons (HVAC / Lights / Presence) are not mutually exclusive |
| **Bug ID** | PULSE-BUG-001 |
| **App** | Pulse DIC Yard (`com.ALECTechnologies.Pulse`) |
| **Build / Version** | 1.1.0 (versionName 1.0.0) |
| **Platform** | Android (Unity app, arm64-v8a) |
| **Device** | Samsung Galaxy Tab S11 Ultra (SM-X936B), Android 14+ |
| **Date reported** | 2026-07-10 |
| **Reported by** | QA Automation |
| **Severity** | Medium |
| **Priority** | Medium |
| **Status** | Open |
| **Area** | Dashboard → Building → Filters → Toggle Icons |

---

## 1. Summary
In the **Filters → Show Icons** view, the **Toggle Icons** controls (HVAC, Lights,
Presence) behave as **independent on/off checkboxes** instead of a
**mutually-exclusive (single-select) group**. By default all three icon layers are
shown at once, and selecting one layer does not hide the others.

## 2. Expected behaviour
Selecting a single sensor layer should display **only that layer**:
- Select **HVAC** → show **only** HVAC icons (Lights and Presence hidden).
- Select **Lights** → show **only** Lights icons.
- Select **Presence** → show **only** Presence icons.

## 3. Actual behaviour
- On entering *Show Icons* mode, **all three** layers (HVAC + Lights + Presence)
  are **ON simultaneously** and all icon types render together on the floor plan.
- Each toggle is **independent**: tapping one only turns that single layer on/off;
  the other two are unaffected.
- Any combination is possible (all on / all off / mixed). There is **no
  single-select behaviour**.

## 4. Steps to reproduce
1. Launch **Pulse DIC Yard** and log in.
2. Select **Main Building** from the top building tabs.
3. Open the **Filters** panel (top-right).
4. In **Select Floor**, choose **Ground Floor**.
5. Ensure the visualization mode is **Show Icons**.
6. Observe the **Toggle Icons** section: HVAC, Lights, Presence are **all
   highlighted (ON)** and all icon types appear on the floor plan.
7. Tap **HVAC**.
   - Observed: HVAC turns **OFF**; **Lights and Presence remain ON**.
8. Tap **Lights**.
   - Observed: Lights turns **OFF**; **Presence remains ON**.

## 5. Reproduction result (observed state transitions)
| Step | HVAC | Lights | Presence |
|---|---|---|---|
| Initial (Show Icons) | ON | ON | ON |
| After tapping HVAC | OFF | ON | ON |
| After tapping Lights | OFF | OFF | ON |

Expected after "tap HVAC" would be: HVAC **ON**, Lights **OFF**, Presence **OFF**.

## 6. Additional finding — inconsistency between modes
The **same three toggles in _Show Color Map_ mode ARE mutually exclusive**
(selecting one layer deselects the others, and the colour legend switches to that
layer). This is the behaviour expected for *Show Icons* too.

| Mode | Toggle behaviour | Correct? |
|---|---|---|
| Show Color Map | Single-select (radio) | ✅ Correct |
| Show Icons | Multi-select (independent checkboxes) | ❌ Bug |

The two modes are inconsistent. Per requirements, **Show Icons should be
single-select** to match Show Color Map.

## 7. Evidence (screenshots in `android-report/`)
| File | Shows |
|---|---|
| `icons-mode.png` | Show Icons — all three toggles ON, all icon types visible |
| `bug-icons-hvac.png` | After tapping HVAC — HVAC OFF, Lights + Presence still ON |
| `bug-icons-lights.png` | After tapping Lights — HVAC + Lights OFF, Presence ON |
| `filter-colormap2.png` | Color Map mode — heatmap + 18–28°C legend |
| `bug-lights.png` | Color Map mode — selecting Lights deselects HVAC (correct) |
| `bug-presence.png` | Color Map mode — selecting Presence deselects Lights (correct) |

## 8. Suggested fix
Make the **Toggle Icons** group behave as a **single-select** control (radio
group): selecting one layer should activate it and deactivate the other two, so
only the chosen sensor icons are displayed — matching the *Show Color Map*
behaviour.

## 9. Notes
- Verified via automated `adb` taps + screenshot capture on a real device.
- App is a Unity canvas; in-app text fields cannot be automated (login is manual).
- Reading on-screen values done via OCR (`scripts/dic_ocr_driver.py`).

---

_Add further Pulse (STRIVE / DIC Yard) bugs below as new sections (PULSE-BUG-002, …)._
