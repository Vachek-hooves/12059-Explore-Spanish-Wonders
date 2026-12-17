# Native Android migration verification

Branch: `migration/kotlin-compose`
React Native recovery branch: `android` (`854b5e5`, also on `origin/android`)

## Verified locally

- `./gradlew :app:assembleDebug --offline --no-daemon --max-workers=2` succeeds with JDK 17.
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`.
- APK manifest reports application ID `com.explorespanish.wonders`, version code 2, min SDK 24, target SDK 36.
- Bundled data parses: 28 places, 24 articles, 28 challenges, 12 regions, 24 quiz questions, 20 phrases. Every place and region image reference resolves to an Android drawable.
- Pixel 9 emulator, Android 37.1: debug APK installed and cold launched; onboarding completed; Discover, Facts, Planner, Journal, Challenges, Atlas, Phrasebook, Quiz, Trip Budget, challenge detail, and empty gallery rendered.
- Android Back from challenge detail returns to the selected Challenges tab after the tab restoration fix.
- The first quiz answer persisted through an app force-stop and restart; the quiz resumed at question 2 with one correct answer. Onboarding also stayed completed.
- No stale React Native Gradle plugin, source import, Hermes flag, New Architecture flag, or autolinking reference remains in `android/`.
- A signed release APK and AAB built using the supplied external keystore. `apksigner verify` succeeds and the APK certificate matches that keystore; `jarsigner -verify` reports the AAB verified. The keystore and passwords are outside this repository.

## Required before release

- Test upgrade over the installed React Native app on a physical device using the original signing key. Confirm saved places, atlas progress, calculator drafts, challenge photos, and archived markers import intact. The first native launch imports the legacy `RKStorage` record into DataStore; this could not be tested without an existing installation and data.
- Test all routes and Android Back on a physical device, rotation, screen sizes, process death, offline mode, photo library selection, camera capture, photo removal, and permission denial. Validate the four calculator results and their saved inputs with representative values.
- Install the signed release APK on a physical device and confirm update installation over the prior production version. The key is not in this repository.
- Publish and download release artifacts through the intended distribution channel, then validate the downloaded APK and AAB.

The app has no backend requests, push integration, or Install Referrer integration. Those items in the general migration guide do not apply to this project.
