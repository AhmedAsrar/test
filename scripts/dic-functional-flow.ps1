# DIC Yard functional flow — coordinate-based tap automation (Unity app).
#
# The app is a Unity canvas, so this drives it by tapping screen coordinates
# (scaled to the 2960x1848 landscape display) and capturing a screenshot after
# each step for visual verification. Requires the app to be already LOGGED IN and
# on the dashboard (login can't be automated — Unity text fields, see docs).
#
# Coordinates are for the Galaxy Tab S11 Ultra at 2960x1848 landscape. Re-capture
# and adjust if the device/resolution changes.
#
# Usage:  .\dic-functional-flow.ps1

$ErrorActionPreference = 'Stop'
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$pkg = 'com.ALECTechnologies.Pulse'
$outDir = Join-Path $PSScriptRoot '..\android-report\functional'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Shot([string]$name) {
    & $adb shell screencap -p /sdcard/s.png
    & $adb pull /sdcard/s.png (Join-Path $outDir "$name.png") | Out-Null
    Write-Host "    captured $name.png"
}
function Tap([int]$x, [int]$y, [string]$name, [int]$wait = 3) {
    Write-Host "==> $name  (tap $x,$y)"
    & $adb shell input tap $x $y
    Start-Sleep -Seconds $wait
    Shot $name
}

# Keep the screen awake for the whole run.
& $adb shell svc power stayon true | Out-Null
& $adb shell settings put system screen_off_timeout 1800000 | Out-Null

# Confirm the app is in the foreground.
$focus = (& $adb shell "dumpsys window | grep mCurrentFocus")
if ($focus -notmatch [regex]::Escape($pkg)) {
    Write-Warning "App not in foreground. Make sure DIC Yard is logged in and on the dashboard."
}

Write-Host "`n--- Building tabs ---"
Tap 692  119  '01-main-building'
Tap 997  117  '02-white-space'
Tap 1344 119  '03-labour-welfare-area'
Tap 430  120  '04-default'

Write-Host "`n--- Camera modes ---"
Tap 1479 1638 '05-top-view-camera'
Tap 1859 1638 '06-free-roam-camera'
Tap 1127 1638 '07-orbit-camera'

Write-Host "`n--- Sidebar ---"
Tap 156 401 '08-alarms'
Tap 156 513 '09-settings'
# The Settings panel is a modal — close it with Cancel before navigating on.
Tap 2431 1656 '09b-settings-cancel'
Tap 156 282 '10-home'

Write-Host "`n--- Top bar ---"
Tap 2699 130 '11-alarms-topbar'
Tap 156  282 '12-home-again'

Write-Host "`nDone. Screenshots saved to $outDir"
