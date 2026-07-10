# DIC Yard — systematic functional coverage run.
#
# Walks the main navigation paths (buildings -> floors -> rooms, camera modes,
# alarms, settings), captures a screenshot per step, and OCR-asserts a label
# where the text is reliably rendered (flat UI). Produces a CSV pass/fail log.
#
# Requires: app LOGGED IN and on the dashboard. Coordinates are for the Galaxy
# Tab S11 Ultra @ 2960x1848 landscape.
#
# Usage:  .\dic-full-coverage.ps1

$ErrorActionPreference = 'Continue'
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$py  = Join-Path $PSScriptRoot '..\alttester\.venv\Scripts\python.exe'
$drv = Join-Path $PSScriptRoot 'dic_ocr_driver.py'
$outDir = Join-Path $PSScriptRoot '..\android-report\coverage'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$csv = Join-Path $outDir 'coverage-results.csv'
"step,action,expected,result" | Set-Content $csv

& $adb shell svc power stayon true | Out-Null
& $adb shell settings put system screen_off_timeout 1800000 | Out-Null

function Shot([string]$name) {
    & $adb shell screencap -p /sdcard/s.png
    & $adb pull /sdcard/s.png (Join-Path $outDir "$name.png") | Out-Null
}
function Log([string]$step, [string]$action, [string]$expected, [string]$result) {
    "{0},{1},{2},{3}" -f $step, $action, $expected, $result | Add-Content $csv
    Write-Host ("[{0}] {1} -> {2}" -f $result, $step, $action)
}
# Tap, screenshot, and (optionally) OCR-assert a label. Result: PASS / FAIL / REVIEW
function Step([string]$id, [int]$x, [int]$y, [string]$name, [string]$assert = '', [int]$wait = 3) {
    & $adb shell input tap $x $y
    Start-Sleep -Seconds $wait
    Shot $name
    if ($assert) {
        & $py $drv assert $assert | Out-Null
        $res = if ($LASTEXITCODE -eq 0) { 'PASS' } else { 'FAIL' }
        Log $id "tap $name" $assert $res
    } else {
        Log $id "tap $name" '(screenshot for manual review)' 'REVIEW'
    }
}

Write-Host "`n===== 1. BUILDING NAVIGATION ====="
Step 'B1' 156  282  '00-home'                'Default'
Step 'B2' 430  119  '01-default'             'Default'
Step 'B3' 692  119  '02-main-building'       'Main'
Step 'B4' 997  117  '03-white-space'         'Space'
Step 'B5' 1344 119  '04-labour-welfare'      'Labour'

Write-Host "`n===== 2. CAMERA MODES (Default view) ====="
Step 'C0' 430  119  '05-default-again'       'Default'
Step 'C1' 1127 1638 '06-orbit-camera'
Step 'C2' 1479 1638 '07-top-view-camera'
Step 'C3' 1859 1638 '08-free-roam-camera'
Step 'C4' 1127 1638 '09-orbit-restore'

Write-Host "`n===== 3. FILTERS: FLOORS & ROOMS (Main Building) ====="
Step 'F0' 692  119  '10-main-building'       'Main'
Step 'F1' 2248 422  '11-open-filters'        'Filters'
Step 'F2' 2454 493  '12-floor-dropdown'
Step 'F3' 2313 615  '13-ground-floor'
Step 'F4' 2795 491  '14-room-dropdown'
Step 'F5' 2629 707  '15-room-first-option'
Step 'F6' 2454 493  '16-floor-dropdown-2'
Step 'F7' 2313 690  '17-first-floor'

Write-Host "`n===== 4. VISUALIZATION TOGGLES ====="
Step 'V1' 2618 604  '18-show-color-map'
Step 'V2' 2357 604  '19-show-icons'

Write-Host "`n===== 5. ALARMS ====="
Step 'A1' 156  401  '20-alarms-panel'        'Critical'
Step 'A2' 1001 113  '21-alarm-critical'
Step 'A3' 1490 113  '22-alarm-clear-all'

Write-Host "`n===== 6. SETTINGS ====="
Step 'S1' 156  513  '23-settings'            'Apply'
Step 'S2' 2434 1660 '24-settings-cancel'

Write-Host "`n===== 7. TOP BAR ====="
Step 'T1' 2699 130  '25-topbar-alarm'
Step 'T2' 156  282  '26-home-final'

Write-Host "`nCoverage run complete. Results: $csv"
Get-Content $csv
