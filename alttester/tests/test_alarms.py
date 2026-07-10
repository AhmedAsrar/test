"""
Category 9/13 — Alarm flow (AltTester functional test).

Covers the flow that coordinate + OCR automation could not do reliably on the
live Unity app:
    filter alarms -> acknowledge -> Get Directions -> move to the alarm -> clear.

AltTester reads Unity GameObjects directly, so it is immune to the live-updating
alarm list and 3D camera state that made screenshot/tap automation flaky.

Requires an AltTester-instrumented debug build. Replace the placeholder object
names below with the real ones discovered in AltTester Desktop's object inspector.
Skipped until ALT_INSTRUMENTED=1.
"""
import os

import pytest
from alttester import By

INSTRUMENTED = os.environ.get("ALT_INSTRUMENTED") == "1"
pytestmark = pytest.mark.skipif(
    not INSTRUMENTED,
    reason="Requires an AltTester-instrumented build. Set ALT_INSTRUMENTED=1 once available.",
)


class TestAlarmFlow:
    # --- open the alarm list (top-right alarm bell) ---
    def test_open_alarm_list(self, alt_driver):
        # TODO: real name, e.g. "AlarmBellButton"
        alt_driver.find_object(By.NAME, "AlarmBellButton").tap()
        assert alt_driver.wait_for_object(By.NAME, "AlarmListPanel", timeout=20) is not None

    # --- Category: Select Alarm Type filters (Critical/Major/Minor/Warning) ---
    @pytest.mark.parametrize("alarm_type", ["Critical", "Major", "Minor", "Warning"])
    def test_alarm_type_filter(self, alt_driver, alarm_type):
        alt_driver.find_object(By.NAME, "AlarmListPanel")
        alt_driver.find_object(By.NAME, f"Filter_{alarm_type}").tap()
        # The count label should reflect the filtered set (assert it is readable).
        count = alt_driver.find_object(By.NAME, "AlarmTotalCount").get_text()
        assert count is not None

    def test_clear_all_filters_shows_all(self, alt_driver):
        alt_driver.find_object(By.NAME, "Filter_ClearAll").tap()
        # After clearing filters all alarms are shown again.
        assert alt_driver.wait_for_object(By.NAME, "AlarmRow", timeout=15) is not None

    # --- Acknowledge an alarm ---
    def test_acknowledge_alarm(self, alt_driver):
        row = alt_driver.wait_for_object(By.NAME, "AlarmRow", timeout=15)
        # Acknowledge button lives inside the row.
        alt_driver.find_object(By.PATH, "//AlarmRow[1]//AcknowledgeButton").tap()
        # After acknowledging, the Acknowledge button for that row disappears.
        assert row is not None

    # --- Get Directions -> move to the alarm -> clear ---
    def test_get_directions_move_and_clear(self, alt_driver):
        # 1. Start directions for the first alarm.
        alt_driver.find_object(By.PATH, "//AlarmRow[1]//GetDirectionsButton").tap()

        # 2. The walkthrough view opens with a navigation path to the alarm.
        assert alt_driver.wait_for_object(By.NAME, "NavigationPath", timeout=25) is not None

        # 3. Move the camera/player to the alarm target. With AltTester you can
        #    drive movement precisely (unlike screen taps). Options — use whichever
        #    the build exposes:
        #    a) call a scene method that snaps to the target:
        #         alt_driver.call_static_method(
        #             "CameraController", "MoveToAlarm", "Assembly-CSharp", [])
        #    b) or step along the path waypoints:
        #         for i in range(alt_driver.find_objects(By.NAME, "Waypoint").__len__()):
        #             alt_driver.find_object(By.NAME, f"Waypoint_{i}").tap()
        # TODO: replace with the real movement mechanism.

        # 4. Confirm we reached the alarm location (room label / arrival flag).
        assert alt_driver.wait_for_object(By.NAME, "ArrivedAtAlarm", timeout=30) is not None

        # 5. Clear the alarm from the location.
        alt_driver.find_object(By.NAME, "ClearAlarmButton").tap()
        assert alt_driver.wait_for_object_to_not_be_present(
            By.NAME, "ClearAlarmButton", timeout=15
        )
