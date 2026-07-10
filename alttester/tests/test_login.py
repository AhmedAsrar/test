"""
Category 2 — Login (AltTester functional tests).

These drive real Unity GameObjects and therefore require an AltTester-instrumented
build of the app. Replace the placeholder object names (e.g. "UsernameInput") with
the real names discovered using AltTester Desktop's object inspector.

Until an instrumented build is available these tests are skipped.
"""
import os

import pytest
from alttester import By

INSTRUMENTED = os.environ.get("ALT_INSTRUMENTED") == "1"
pytestmark = pytest.mark.skipif(
    not INSTRUMENTED,
    reason="Requires an AltTester-instrumented build. Set ALT_INSTRUMENTED=1 once available.",
)

VALID_USER = os.environ.get("PULSE_USER", "validuser")
VALID_PASS = os.environ.get("PULSE_PASS", "validpass")


class TestLogin:
    def test_login_screen_loads(self, alt_driver):
        # TODO: use the real GameObject name from AltTester Desktop.
        assert alt_driver.wait_for_object(By.NAME, "UsernameInput", timeout=20) is not None
        assert alt_driver.find_object(By.NAME, "PasswordInput") is not None
        assert alt_driver.find_object(By.NAME, "LoginButton") is not None

    def test_valid_login(self, alt_driver):
        alt_driver.find_object(By.NAME, "UsernameInput").set_text(VALID_USER)
        alt_driver.find_object(By.NAME, "PasswordInput").set_text(VALID_PASS)
        alt_driver.find_object(By.NAME, "LoginButton").tap()
        assert alt_driver.wait_for_object(By.NAME, "Dashboard", timeout=30) is not None

    def test_invalid_login_shows_error(self, alt_driver):
        alt_driver.find_object(By.NAME, "UsernameInput").set_text("wrong")
        alt_driver.find_object(By.NAME, "PasswordInput").set_text("wrong")
        alt_driver.find_object(By.NAME, "LoginButton").tap()
        assert alt_driver.wait_for_object(By.NAME, "ErrorMessage", timeout=15) is not None

    def test_empty_fields_validation(self, alt_driver):
        alt_driver.find_object(By.NAME, "UsernameInput").set_text("")
        alt_driver.find_object(By.NAME, "PasswordInput").set_text("")
        alt_driver.find_object(By.NAME, "LoginButton").tap()
        assert alt_driver.wait_for_object(By.NAME, "ValidationMessage", timeout=15) is not None
