# Pulse STRIVE / DIC Yard — Manual Test Cases

**App under test:** `com.ALECTechnologies.PulseSTRIVE` (Unity, arm64-v8a)
**Also applies to:** Pulse DIC Yard (`Pulse DIC Yard.apk`)
**Build/version:** 1.1.0
**Target device:** Samsung Tab (and Android emulator `pulse_pixel` for smoke)

## How to use this document
- **Result** column: mark `Pass` / `Fail` / `Blocked` / `N/A`.
- Attach screenshots for any `Fail` (the automated suite also drops screenshots in `android-report/`).
- Legend for **Auto?**: 🤖 = covered by the automated black-box suite (`android/specs/`); 👁️ = requires manual/visual verification; 🧩 = requires AltTester-instrumented build for automation.

> Why some items are manual: the app is a Unity app that renders on a single canvas, so Appium cannot read in-app elements (buttons, text, KPIs). Deep functional automation needs an **AltTester**-instrumented debug build from the Unity project.

---

## 1. Installation & Launch
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 1.1 | App installs | Install the APK via store/adb | Installs with no error | 🤖 | |
| 1.2 | Icon & name | View app drawer | Correct icon + "Pulse STRIVE" label | 👁️ | |
| 1.3 | Launch | Tap the icon | App opens | 🤖 | |
| 1.4 | No startup crash | Observe first 30s | No crash / ANR | 🤖 | |
| 1.5 | Splash/logo | Watch launch | Splash/logo shows then main screen | 👁️ (screenshot 🤖) | |

## 2. Login
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 2.1 | Valid login | Enter valid user/pass, submit | Logs in to dashboard | 🧩 | |
| 2.2 | Invalid login | Enter wrong credentials | Error message, no access | 🧩 | |
| 2.3 | Empty fields | Submit blank user/pass | Validation message | 🧩 | |
| 2.4 | Password masking | Type password | Characters masked (dots) | 👁️ | |
| 2.5 | Forgot password | Tap "Forgot password" | Reset flow works | 👁️ | |
| 2.6 | Logout & re-login | Logout, then login again | Session cleared, re-login works | 🧩 | |

## 3. Navigation
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 3.1 | All menus | Open each menu item | Each opens correct screen | 🧩 | |
| 3.2 | Back button | Press device Back on each screen | Returns to previous screen | 🤖 (no-crash) / 👁️ | |
| 3.3 | Home button | Use in-app Home | Returns to home/dashboard | 🧩 | |
| 3.4 | All paths | Traverse every nav path | No dead ends | 👁️ | |
| 3.5 | No broken screens | Visit all screens | Nothing blank/broken | 👁️ | |

## 4. UI / UX
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 4.1 | Button alignment | Inspect each screen | Buttons aligned | 👁️ | |
| 4.2 | Text visibility | Inspect labels | All text readable | 👁️ | |
| 4.3 | Font consistency | Inspect typography | Consistent fonts | 👁️ | |
| 4.4 | Icons | Inspect icons | Correct, not broken | 👁️ | |
| 4.5 | Images | Inspect images | Loaded correctly | 👁️ | |
| 4.6 | No overlap | Inspect layout | No overlapping elements | 👁️ | |
| 4.7 | Orientation | Rotate device | Layout adapts | 🤖 (no-crash) / 👁️ | |
| 4.8 | Dark mode | Toggle dark mode (if supported) | Renders correctly | 👁️ | |

## 5. Functional Testing (per release notes)
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 5.1 | Dashboard | Open dashboard | Data loads, indicators show | 🧩 | |
| 5.2 | Device list | Open device list | List loads | 🧩 | |
| 5.3 | Reports | Open reports | Reports render | 🧩 | |
| 5.4 | Notifications | Open notifications | List loads | 🧩 | |
| 5.5 | Camera | Open camera feature | Works | 🧩 | |
| 5.6 | Maps | Open maps | Map loads | 🧩 | |
| 5.7 | Building navigation | Open a building | Loads (see §8) | 🧩 | |
| 5.8 | CCTV | Open CCTV | Feeds load (see §9) | 🧩 | |
| 5.9 | Search | Use search | Correct results | 🧩 | |
| 5.10 | Filters | Apply filters | Data filtered | 🧩 | |
| 5.11 | Settings | Open settings | Options work | 🧩 | |
| 5.12 | Error messages | Trigger error states | Clear messages, no crash | 👁️ | |
| 5.13 | Loading indicators | Trigger data loads | Spinners/skeletons show | 👁️ | |

## 6. Touch Gestures
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 6.1 | Single tap | Tap element | Responds | 🤖 (no-crash) | |
| 6.2 | Double tap | Double tap | Responds | 🤖 | |
| 6.3 | Long press | Hold | Context/response | 🤖 | |
| 6.4 | Swipe | Swipe 4 directions | Scroll/pan | 🤖 | |
| 6.5 | Pinch zoom | Pinch in/out | Zoom | 🤖 | |
| 6.6 | Rotate gesture | Two-finger rotate | Rotates (if supported) | 👁️ | |
| 6.7 | Drag & drop | Drag item | Moves | 👁️ | |
| 6.8 | Two-finger | Two-finger gestures | Correct behavior | 👁️ | |

## 7. Camera Movement (3D)
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 7.1 | Rotate camera | Drag to rotate | Smooth rotate | 🧩 / 👁️ | |
| 7.2 | Pan | Two-finger drag | Smooth pan | 👁️ | |
| 7.3 | Zoom in/out | Pinch | Smooth zoom | 👁️ | |
| 7.4 | Reset camera | Use reset control | Returns to default | 🧩 | |
| 7.5 | Smoothness | Move continuously | No flicker/clipping | 👁️ | |

## 8. Building Navigation
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 8.1 | Building opens | Select building | Opens | 🧩 | |
| 8.2 | Floor loads | Select floor | Loads | 🧩 | |
| 8.3 | Floor switching | Switch floors | Fast, correct | 🧩 | |
| 8.4 | Room navigation | Navigate rooms | Works | 🧩 | |
| 8.5 | Building buttons | Use nav buttons | Respond | 🧩 | |
| 8.6 | Navigation speed | Time transitions | Acceptable | 👁️ | |

## 9. CCTV
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 9.1 | Cameras load | Open CCTV | Cameras list/loads | 🧩 | |
| 9.2 | Live feed | Open a camera | Live video plays | 👁️ | |
| 9.3 | Full screen | Enter full screen | Expands | 🧩 | |
| 9.4 | Exit full screen | Exit | Returns | 🧩 | |
| 9.5 | Multiple cameras | Open several | All stream | 👁️ | |
| 9.6 | Network interruption | Drop network mid-feed | Graceful handling/retry | 🤖 (no-crash) / 👁️ | |

## 10. Data Validation
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 10.1 | KPIs | View KPIs | Correct values | 🧩 | |
| 10.2 | Device status | View status | Accurate | 🧩 | |
| 10.3 | Temperature | View temp | Correct | 🧩 | |
| 10.4 | Energy values | View energy | Correct | 🧩 | |
| 10.5 | Charts/Graphs | View charts | Render correctly | 👁️ | |
| 10.6 | Live updates | Wait for update | Values refresh | 👁️ | |
| 10.7 | vs Web | Compare with web app | Values match | 👁️ | |

## 11. Performance
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 11.1 | Launch time | Cold start | Within budget | 🤖 | |
| 11.2 | Screen load | Open screens | Fast | 👁️ | |
| 11.3 | Camera load | Open CCTV | Fast | 👁️ | |
| 11.4 | Navigation smoothness | Move around | Smooth | 👁️ | |
| 11.5 | FPS while moving | Move camera | Stable FPS | 🧩 (Unity profiler) | |
| 11.6 | Memory usage | Monitor PSS | Reasonable, no leak | 🤖 | |
| 11.7 | Battery usage | Extended use | Acceptable | 👁️ | |

## 12. Network Testing
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 12.1 | Wi-Fi | Use on Wi-Fi | Loads | 🤖 | |
| 12.2 | Slow internet | Throttle network | Loads/handles | 👁️ | |
| 12.3 | No internet | Disable network | Retry/error message | 🤖 (no-crash) / 👁️ | |
| 12.4 | Reconnect | Re-enable network | Recovers | 🤖 | |

## 13. Interruptions
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 13.1 | Incoming call | Simulate call | App survives | 🤖 (background) | |
| 13.2 | Notification | Receive notification | No disruption | 🤖 | |
| 13.3 | Lock/Unlock | Lock then unlock | Resumes | 🤖 | |
| 13.4 | Home button | Press Home, return | Resumes | 🤖 | |
| 13.5 | Recent apps | Open recents, return | Resumes | 🤖 | |
| 13.6 | Resume | Reopen after background | State preserved | 🤖 (no-crash) / 👁️ | |

## 14. Crash Testing
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 14.1 | Rapid taps | Tap rapidly | No crash | 🤖 | |
| 14.2 | Screen switching | Switch quickly | No crash | 🧩 / 👁️ | |
| 14.3 | Rotate | Rotate repeatedly | No crash | 🤖 | |
| 14.4 | Minimize/Restore | Background/foreground | No crash | 🤖 | |
| 14.5 | Long background | Background several minutes | Resumes cleanly | 👁️ | |

## 15. Tablet-Specific
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 15.1 | Screen scaling | View on tablet | Scales correctly | 👁️ | |
| 15.2 | Landscape | Rotate landscape | Correct layout | 🤖 (no-crash) / 👁️ | |
| 15.3 | Portrait | Rotate portrait (if supported) | Correct layout | 🤖 / 👁️ | |
| 15.4 | Touch responsiveness | Interact | Responsive | 👁️ | |
| 15.5 | Multi-touch | Two-finger input | Works | 🤖 (pinch) | |
| 15.6 | Keyboard input | Type in fields | Works | 👁️ | |
| 15.7 | Resolution | Different resolutions | Compatible | 👁️ | |

## 16. Security
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 16.1 | Session timeout | Idle past timeout | Session expires | 👁️ | |
| 16.2 | Logout clears session | Logout, reopen | Must re-login | 🧩 | |
| 16.3 | No sensitive data exposed | Inspect storage/logs | No plaintext secrets | 👁️ | |
| 16.4 | Access control | Try restricted actions | Denied appropriately | 👁️ | |

## 17. Regression
| ID | Test | Steps | Expected | Auto? | Result |
|----|------|-------|----------|-------|--------|
| 17.1 | Previously fixed bugs | Re-test known fixed issues | Not reappeared | 👁️ | |
| 17.2 | Smoke after each build | Run automated suite | All black-box tests pass | 🤖 | |

---

## Automated coverage summary
Run the automated black-box suite with:
```powershell
npm run android:test:full
```
Covered specs (`android/specs/`):
- `01-installation-launch.spec.ts` — §1
- `02-touch-gestures.spec.ts` — §6
- `03-interruptions.spec.ts` — §13
- `04-network.spec.ts` — §12
- `05-performance.spec.ts` — §11
- `06-stability-crash.spec.ts` — §14
- `07-orientation.spec.ts` — §4/§15 (device-level)

Artifacts (screenshots, `performance.json`, logs) are written to `android-report/`.
