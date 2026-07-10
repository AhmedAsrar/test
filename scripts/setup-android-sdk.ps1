# Idempotent Android SDK setup: installs SDK packages, creates an AVD, and sets
# user environment variables (JAVA_HOME, ANDROID_HOME, PATH).
# Safe to re-run.

$ErrorActionPreference = 'Stop'

$javaHome = "C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"

$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk

$sm = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
$avdm = "$sdk\cmdline-tools\latest\bin\avdmanager.bat"

$image = "system-images;android-34;google_apis;x86_64"

Write-Host "==> Accepting licenses"
1..50 | ForEach-Object { 'y' } | & $sm --licenses | Out-Null

Write-Host "==> Installing SDK packages (this downloads ~1.5 GB, please wait)"
& $sm "platform-tools" "build-tools;34.0.0" "platforms;android-34" "emulator" $image

Write-Host "==> Creating AVD 'pulse_pixel'"
if (-not (Test-Path "$env:USERPROFILE\.android\avd\pulse_pixel.avd")) {
    'no' | & $avdm create avd --name "pulse_pixel" --package $image --device "pixel_6" --force
} else {
    Write-Host "    AVD 'pulse_pixel' already exists"
}

Write-Host "==> Setting persistent environment variables"
[Environment]::SetEnvironmentVariable("JAVA_HOME", $javaHome, "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdk, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $sdk, "User")

$paths = @(
    "$javaHome\bin",
    "$sdk\platform-tools",
    "$sdk\emulator",
    "$sdk\cmdline-tools\latest\bin"
)
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $userPath) { $userPath = "" }
$parts = $userPath.Split(';') | Where-Object { $_ -ne "" }
foreach ($p in $paths) {
    if ($parts -notcontains $p) { $parts += $p }
}
$newPath = ($parts -join ';')
[Environment]::SetEnvironmentVariable("Path", $newPath, "User")

Write-Host ""
Write-Host "==> Verification"
Write-Host ("JAVA_HOME     : " + $javaHome)
Write-Host ("ANDROID_HOME  : " + $sdk)
Write-Host ("adb           : " + (Test-Path "$sdk\platform-tools\adb.exe"))
Write-Host ("emulator      : " + (Test-Path "$sdk\emulator\emulator.exe"))
Write-Host ("system image  : " + (Test-Path "$sdk\system-images\android-34\google_apis\x86_64"))
& $avdm list avd
Write-Host ""
Write-Host "ANDROID_SETUP_DONE"
