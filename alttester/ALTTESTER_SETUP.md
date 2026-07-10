# AltTester (Unity) Functional Testing — Setup

This covers the **deep functional** automation (login, navigation, dashboards,
building navigation, CCTV, KPIs, camera) that the black-box Appium suite cannot
reach because the app renders on a single Unity canvas.

> **Language:** AltTester has **no JavaScript driver**. Official bindings are
> Python, Java, C#, Robot Framework. This project uses **Python** (installed at
> `alttester/.venv`).

---

## The one hard requirement: an instrumented build

AltTester works **only** on an app that was built in Unity with the **AltTester
Unity SDK** imported. The release APKs (`Pulse - STRIVE (1.1.0).apk`,
`Pulse DIC Yard.apk`) are **not** instrumented, so these tests are skipped until
an instrumented **debug** build is available.

### Ask the dev team (or do it in the Unity project):
1. In Unity: **AltTester® → download & import** the AltTester Unity SDK package
   (adds `Newtonsoft.Json`, `Editor Coroutines` deps).
2. Open **AltTester® → AltTester® Editor**.
3. Set **AltTester Port = 13000**, select scenes, select **Android** platform.
4. **Player Settings → Resolution and Presentation → Run in background = ON**.
5. **Build Only** to produce an **instrumented debug APK**.
6. Send you that APK (do **not** ship it to production).

---

## Architecture (AltTester 2.x)

```
 instrumented app  ──►  AltTester Server (this PC, :13000)  ◄──  AltDriver (pytest)
```

Both the app and the tests connect to the **AltTester Server**. For a physical
Android device the app must reach the PC's server, so we reverse-forward the port:

```
adb reverse tcp:13000 tcp:13000
```

(The `conftest.py` fixture and `run.ps1` do this automatically.)

---

## One-time setup on this PC

1. **AltTester Server** — install **AltTester Desktop** from
   <https://alttester.com/downloads/> and open it (it hosts the server on 13000).
   Alternatively run the server via Docker:
   ```powershell
   docker run -p 13000:13000 alttestertools/alttester:2.3.3
   ```
2. Python env is already created:
   ```powershell
   cd alttester
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

---

## Running the tests

1. Start **AltTester Desktop** (or the docker server).
2. Install & launch the **instrumented** APK on the device/emulator:
   ```powershell
   adb install -r "path\to\PulseSTRIVE-instrumented-debug.apk"
   ```
   The app should show *"Waiting to connect to AltTester® Server..."*.
3. Discover real GameObject names: open **AltTester Desktop → connect → inspect**
   the object hierarchy. Replace the placeholder names in `tests/*.py`
   (e.g. `UsernameInput`, `Menu_Dashboard`, `Building_1`).
4. Run:
   ```powershell
   $env:ALT_INSTRUMENTED = "1"
   $env:ALT_APP_NAME = "Pulse"        # the app name configured in the AltTester Editor
   .\run.ps1
   ```

### Useful environment variables
| Var | Purpose | Default |
|-----|---------|---------|
| `ALT_INSTRUMENTED` | Set to `1` to actually run (else tests skip) | unset |
| `ALT_APP_NAME` | App name from the AltTester Editor | `__default__` |
| `ALT_HOST` / `ALT_PORT` | AltTester server address | `127.0.0.1` / `13000` |
| `PULSE_USER` / `PULSE_PASS` | Valid login credentials for `test_login.py` | placeholders |

---

## What maps to your 17-category plan
These AltTester tests cover the 🧩 items in `docs/Pulse-Manual-Test-Cases.md`:
- §2 Login — `tests/test_login.py`
- §3 Navigation, §5 Functional, §8 Building navigation — `tests/test_navigation.py`

Extend with more spec files for §7 Camera, §9 CCTV, §10 Data validation once you
can inspect the real object names in AltTester Desktop.

---

## Alarm flow (`tests/test_alarms.py`) — why AltTester is needed here
The alarm flow **Get Directions → move to the alarm → acknowledge/clear** could
not be automated reliably with screenshot + OCR + coordinate taps because:
- the alarm list **updates live** (rows shift between reading and tapping), and
- moving through the **Unity 3D walkthrough** needs camera/player control that
  screen taps can't drive precisely.

AltTester solves both by talking to GameObjects directly. To finish this test,
ask the dev team to confirm / expose these object names (placeholders are in the
test file — replace them):

| Placeholder in test | What it is |
|---|---|
| `AlarmBellButton` | Top-right alarm bell that opens the alarm list |
| `AlarmListPanel` | The alarm list modal |
| `AlarmRow` | A single alarm row (support indexed `//AlarmRow[1]`) |
| `Filter_Critical` / `_Major` / `_Minor` / `_Warning` / `_ClearAll` | Alarm-type filter buttons |
| `AlarmTotalCount` | The "Total N" count label |
| `AcknowledgeButton` / `GetDirectionsButton` / `ClearAlarmButton` | Per-row action buttons |
| `NavigationPath` | The walkthrough path shown after Get Directions |
| `ArrivedAtAlarm` | Flag/label shown when the camera reaches the alarm |
| A movement hook | e.g. a `CameraController.MoveToAlarm()` static method, or `Waypoint_*` objects to step along |

---

## Current status
- ✅ Python driver installed (`AltTester-Driver 2.3.3`), pytest scaffold (**20 tests**) collects.
- ✅ Tests: `test_login.py`, `test_navigation.py`, `test_alarms.py` (login, nav, alarm flow).
- ⏳ **Blocked** on: (1) an instrumented debug APK, (2) AltTester Desktop/server, (3) real object names.

