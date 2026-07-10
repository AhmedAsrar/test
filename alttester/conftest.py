"""
Shared pytest fixtures for AltTester (Unity) functional tests.

Architecture (AltTester 2.x):
  instrumented app  ->  AltTester Server (on this PC, port 13000)  <-  AltDriver

For a physical Android device / tablet you must reverse-forward the port so the
app on the device can reach the server running on this PC:

    adb reverse tcp:13000 tcp:13000

The `alt_driver` fixture below will attempt that automatically if `ADB` points to
your adb executable (defaults to the SDK path used by this repo).
"""
import os
import subprocess

import pytest
from alttester import AltDriver

ALT_HOST = os.environ.get("ALT_HOST", "127.0.0.1")
ALT_PORT = int(os.environ.get("ALT_PORT", "13000"))
ALT_APP_NAME = os.environ.get("ALT_APP_NAME", "__default__")
ADB = os.environ.get(
    "ADB",
    os.path.expandvars(r"%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"),
)


def _adb_reverse() -> None:
    """Reverse-forward the AltTester port from the device to this PC."""
    if not os.path.exists(ADB):
        return
    try:
        subprocess.run(
            [ADB, "reverse", f"tcp:{ALT_PORT}", f"tcp:{ALT_PORT}"],
            check=False,
            capture_output=True,
            timeout=15,
        )
    except Exception:
        pass


@pytest.fixture(scope="session")
def alt_driver():
    """Connect to the instrumented app via the AltTester server.

    Requires:
      1. AltTester Server running on this PC (AltTester Desktop or docker).
      2. The instrumented debug build of the app running on the device.
      3. For Android devices: `adb reverse tcp:13000 tcp:13000` (done below).
    """
    _adb_reverse()
    driver = AltDriver(host=ALT_HOST, port=ALT_PORT, app_name=ALT_APP_NAME)
    yield driver
    driver.stop()
