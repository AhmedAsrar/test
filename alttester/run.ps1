# Runs the AltTester (Unity) functional tests.
#
# Prerequisites (see ALTTESTER_SETUP.md):
#   1. AltTester Server running on this PC (AltTester Desktop or docker), port 13000.
#   2. Instrumented debug build of the app installed & running on the device.
#   3. Device connected (adb) OR emulator running.
#
# Usage:
#   .\run.ps1                 # runs the tests (skips unless instrumented build ready)
#   $env:ALT_INSTRUMENTED=1; .\run.ps1   # actually execute against the instrumented app

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$py = Join-Path $here ".venv\Scripts\python.exe"

if (Test-Path $adb) {
    Write-Host "Reverse-forwarding AltTester port 13000 (device -> PC)..."
    & $adb reverse tcp:13000 tcp:13000 | Out-Null
}

& $py -m pytest @args
