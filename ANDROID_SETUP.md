# Android App Testing (Appium + WebdriverIO)

This adds native Android app automation to the project, **alongside** the
existing Playwright web tests. It uses **Appium** (UiAutomator2 driver) driven
by **WebdriverIO**.

> Playwright cannot automate native Android apps — Appium does. The two stacks
> live side by side: Playwright for web (`tests/`), Appium/WDIO for the app
> (`android/`).

---

## 1. Prerequisites (one-time machine setup)

### a. Node.js
Already required by this repo (Node 18+).

### b. Java JDK (17+)
UiAutomator2 needs a JDK.

1. Install **Temurin/OpenJDK 17** (e.g. via https://adoptium.net or `winget install EclipseAdoptium.Temurin.17.JDK`).
2. Set `JAVA_HOME` to the JDK folder and add `%JAVA_HOME%\bin` to `PATH`.

Verify:
```powershell
java -version
```

### c. Android SDK (command-line tools + platform-tools + emulator)
Easiest path is **Android Studio** (bundles the SDK, emulator, and an AVD manager):

1. Install Android Studio: `winget install Google.AndroidStudio` (or download it).
2. Open it → **More Actions → SDK Manager** → install:
   - Android SDK Platform (e.g. API 34)
   - Android SDK Platform-Tools
   - Android SDK Command-line Tools
   - An emulator system image (e.g. "Google APIs Intel x86_64 System Image")
3. Set environment variables (PowerShell, then restart the terminal):
   ```powershell
   setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
   setx PATH "$env:PATH;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator;$env:LOCALAPPDATA\Android\Sdk\cmdline-tools\latest\bin"
   ```

Verify:
```powershell
adb version
emulator -list-avds
```

### d. Create / start an emulator (or use a real device)
- **Emulator:** In Android Studio → **Device Manager → Create Device**, then start it.
  Or from CLI: `emulator -avd <AVD_NAME>`.
- **Real device:** Enable *Developer options → USB debugging*, plug in via USB, accept the prompt.

Confirm a device is connected:
```powershell
adb devices
```
You should see a device listed as `device` (not `unauthorized`/`offline`).

---

## 2. Project setup

Install the new dependencies (added to `package.json`):
```powershell
npm install
```

Install the Appium Android driver:
```powershell
npm run android:drivers
```

Check the Android toolchain is correctly configured:
```powershell
npm run android:doctor
```
Fix any ❌ items it reports (usually `JAVA_HOME` / `ANDROID_HOME`).

---

## 3. Add the app under test

Copy the APKs into `android/apps/`:
```
android/apps/Pulse - STRIVE (1.1.0).apk
android/apps/Pulse DIC Yard.apk
```
The default APK is `Pulse - STRIVE (1.1.0).apk`. To run a different one, set
`ANDROID_APP` (see below). APKs are git-ignored.

---

## 4. Run the tests

Make sure an emulator/device is running (`adb devices`), then:
```powershell
npm run android:test
```

### Auto-boot an emulator

To boot an AVD automatically and then run the tests in one step:
```powershell
npm run android:test:full
```

Or just boot an emulator (and wait until it's fully ready):
```powershell
npm run android:emulator
```

By default it boots the AVD named in `ANDROID_AVD` (or the first available AVD).
To pick a specific one:
```powershell
$env:ANDROID_AVD = "Pixel_7_API_34"; npm run android:emulator
# or pass it directly:
node scripts/boot-emulator.mjs Pixel_7_API_34
```
If a device is already connected, the script skips booting a new one.

Run against the other APK:
```powershell
$env:ANDROID_APP = "android/apps/Pulse DIC Yard.apk"; npm run android:test
```

Appium is started/stopped automatically by the WDIO `appium` service — you do
**not** need to launch `appium` manually.

---

## 5. Finding real element locators (Appium Inspector)

The sample page object uses placeholder selectors. To capture real ones:

1. Download **Appium Inspector**: https://github.com/appium/appium-inspector/releases
2. Start Appium manually once: `npx appium`
3. In Appium Inspector, connect to `http://127.0.0.1:4723` with capabilities:
   ```json
   {
     "platformName": "Android",
     "appium:automationName": "UiAutomator2",
     "appium:deviceName": "Android Emulator",
     "appium:app": "C:\\full\\path\\to\\android\\apps\\Pulse - STRIVE (1.1.0).apk"
   }
   ```
4. Use the inspector to read `accessibility id`, `resource-id`, or `text`, then
   update `android/pageobjects/*.ts`.

---

## Project structure (Android part)

```
wdio.conf.ts                     WebdriverIO + Appium config
tsconfig.json                    TypeScript config for the WDIO runner
android/
  apps/                          Place APKs here (git-ignored)
  pageobjects/
    app.screen.ts                Base screen with locator helpers
    home.screen.ts               Example screen (update selectors)
  specs/
    app.smoke.spec.ts            Example smoke test
android-report/                  HTML/spec output (git-ignored)
```

## npm scripts

| Script | Purpose |
| --- | --- |
| `npm run android:test` | Run the Appium/WDIO Android tests |
| `npm run android:emulator` | Boot an AVD and wait until it is ready |
| `npm run android:test:full` | Boot an emulator, then run the tests |
| `npm run android:drivers` | Install the Appium UiAutomator2 driver |
| `npm run android:doctor` | Diagnose Android/Appium environment issues |
