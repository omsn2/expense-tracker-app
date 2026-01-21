# 🚀 Quick Build & Deploy Guide

## For Testing (Debug Build)

```bash
# 1. Build web app
npm run build

# 2. Sync with Capacitor
npx cap sync android

# 3. Open in Android Studio
npx cap open android

# 4. Run on device/emulator
# Click the green "Run" button in Android Studio
```

## For Google Play (Release Build)

### First Time Setup

```bash
# 1. Generate keystore (ONE TIME ONLY)
keytool -genkey -v -keystore android/keystores/finflow-release.keystore -alias finflow -keyalg RSA -keysize 2048 -validity 10000

# 2. Create android/key.properties with:
storePassword=YOUR_PASSWORD
keyPassword=YOUR_PASSWORD
keyAlias=finflow
storeFile=keystores/finflow-release.keystore

# 3. BACKUP YOUR KEYSTORE SAFELY!
```

### Every Release

```bash
# 1. Update version in android/app/build.gradle
# versionCode: increment by 1 (e.g., 1, 2, 3...)
# versionName: update version (e.g., "1.0.0", "1.0.1")

# 2. Build web app
npm run build

# 3. Sync with Capacitor
npx cap sync android

# 4. Build release AAB
cd android
./gradlew bundleRelease

# Output: android/app/build/outputs/bundle/release/app-release.aab
```

### Or Use Android Studio

```bash
# 1-3. Same as above

# 4. Open in Android Studio
npx cap open android

# 5. Build > Generate Signed Bundle / APK
# Select "Android App Bundle"
# Choose your keystore
# Build release
```

## Quick Checklist Before Upload

- [ ] Version code incremented
- [ ] Version name updated
- [ ] Tested on real device
- [ ] No crashes or bugs
- [ ] Privacy policy ready
- [ ] Screenshots prepared
- [ ] App description written

## File Locations

- **Release AAB**: `android/app/build/outputs/bundle/release/app-release.aab`
- **Release APK**: `android/app/build/outputs/apk/release/app-release.apk`
- **Keystore**: `android/keystores/finflow-release.keystore` (KEEP SAFE!)

## Common Issues

### "Keystore not found"
- Make sure `key.properties` exists in `android/` folder
- Check the `storeFile` path is correct

### "Wrong password"
- Verify passwords in `key.properties`
- Passwords are case-sensitive

### "Build failed"
- Run `npm run build` first
- Run `npx cap sync android`
- Clean build: `cd android && ./gradlew clean`

## Version Management

```
versionCode: 1, 2, 3, 4... (increment for each upload)
versionName: "1.0.0", "1.0.1", "1.1.0", "2.0.0"
```

**Semantic Versioning:**
- Major.Minor.Patch (e.g., 2.1.3)
- Major: Breaking changes
- Minor: New features
- Patch: Bug fixes

---

**Need help?** See `GOOGLE_PLAY_DEPLOYMENT.md` for detailed instructions.
