# Explore Spanish Wonders (Android)

A native Android travel guide built with Kotlin and Jetpack Compose. The app includes 28 destinations, 24 journal articles, 12 regional guides, 20 Spanish phrases, a 24-question quiz, four travel calculators, and 28 photo challenges. Guide content is bundled for offline use.

## Build

Open `android/` in Android Studio with JDK 17 and Android SDK 36, or run:

```sh
cd android
./gradlew :app:assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

Release signing uses `MYAPP_UPLOAD_STORE_FILE`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_ALIAS`, and `MYAPP_UPLOAD_KEY_PASSWORD` from environment variables or local Gradle properties. `MYAPP_UPLOAD_STORE_FILE` may be an absolute path to the keystore. Keep the keystore and passwords outside this repository. With all four values supplied, run `./gradlew :app:assembleRelease :app:bundleRelease` from `android/`. The signed outputs are `app/build/outputs/apk/release/app-release.apk` and `app/build/outputs/bundle/release/app-release.aab`. Keep the prior production signing key when distributing an update.

## Local data migration

The application ID remains `com.explorespanish.wonders`. On first native launch, the app imports the `spanish-wonders-v1` JSON record from the React Native AsyncStorage `RKStorage` database into Android DataStore. Saved destinations, atlas progress, calculator drafts, challenge entries, and archived markers are retained. Challenge photos remain in the app's `files/challenge-photos` directory. Keep the previous app's data during an upgrade; uninstalling it first removes that data.

## Migration branch

The React Native implementation is preserved on the committed `android` branch. This branch contains the standalone Android app. Device smoke tests, upgrade and data-retention checks, and release signing verification are still required before distribution.
