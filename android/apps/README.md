# Android app packages (.apk)

Place the app-under-test APKs in this folder. The WebdriverIO config
(`wdio.conf.ts`) defaults to:

- `Pulse - STRIVE (1.1.0).apk`

Expected files:

- `Pulse - STRIVE (1.1.0).apk`
- `Pulse DIC Yard.apk`

To target a different APK at runtime, set the `ANDROID_APP` env var, e.g.:

```powershell
$env:ANDROID_APP = "android/apps/Pulse DIC Yard.apk"; npm run android:test
```

> APKs are ignored by git (see `.gitignore`). Copy them here manually.
