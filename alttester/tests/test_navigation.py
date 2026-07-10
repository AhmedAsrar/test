"""
Categories 3, 5, 8 — Navigation / Functional / Building navigation (AltTester).

Placeholders for the deep functional flows that require an instrumented build.
Replace object names with real Unity GameObject names from AltTester Desktop.

Skipped until an instrumented build is available (set ALT_INSTRUMENTED=1).
"""
import os

import pytest
from alttester import By

INSTRUMENTED = os.environ.get("ALT_INSTRUMENTED") == "1"
pytestmark = pytest.mark.skipif(
    not INSTRUMENTED,
    reason="Requires an AltTester-instrumented build. Set ALT_INSTRUMENTED=1 once available.",
)


class TestNavigation:
    # --- Category 3: Navigation ---
    @pytest.mark.parametrize("menu", ["Dashboard", "Devices", "Reports", "Notifications", "Settings"])
    def test_menu_opens(self, alt_driver, menu):
        alt_driver.find_object(By.NAME, f"Menu_{menu}").tap()
        assert alt_driver.wait_for_object(By.NAME, f"Screen_{menu}", timeout=20) is not None

    # --- Category 5: Functional (data loads) ---
    def test_dashboard_loads_data(self, alt_driver):
        alt_driver.find_object(By.NAME, "Menu_Dashboard").tap()
        assert alt_driver.wait_for_object(By.NAME, "KPI_Container", timeout=25) is not None

    def test_device_list_loads(self, alt_driver):
        alt_driver.find_object(By.NAME, "Menu_Devices").tap()
        assert alt_driver.wait_for_object(By.NAME, "DeviceList", timeout=25) is not None

    # --- Category 8: Building navigation ---
    def test_building_opens_and_floor_loads(self, alt_driver):
        alt_driver.find_object(By.NAME, "Building_1").tap()
        assert alt_driver.wait_for_object(By.NAME, "FloorSelector", timeout=25) is not None
        alt_driver.find_object(By.NAME, "Floor_1").tap()
        assert alt_driver.wait_for_object(By.NAME, "FloorView", timeout=25) is not None
