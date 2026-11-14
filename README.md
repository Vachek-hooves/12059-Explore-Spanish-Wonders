# Explore Spanish Wonders

A React Native / TypeScript travel companion built around the supplied designs and local image assets.

## Run

Requires Node 22.11 or newer, Xcode for iOS, and Android SDK / Java 17 for Android.

```sh
npm install
cd ios && pod install && cd ..
npm start
npm run ios
```

## Features

- Four-second local WebView route animation and three onboarding pages.
- 28 destinations with local images, search, category filters, bookmarks, sharing and directions.
- Spain Atlas: 12 regional guides with official English reading links, 20 phrase cards and a 24-question quiz with saved progress.
- Trip budget, fuel, travel-time and group-split calculators with persisted inputs.
- 24 full English travel articles supplied with the project.
- 28 photo challenges with camera/library import, requirement confirmation, local galleries and deletion.
- AsyncStorage persists personal data; imported photos are copied into app document storage.
- Responsive layouts react to window resizing, landscape, small phones and expanded foldable displays. Content uses safe areas and scrollable forms.

User collections and calculator amounts start empty. No sample photos, completed challenges or personal markers are inserted. All bundled imagery comes from the original project assets.

## Structure

`src/components` contains shared UI, `src/screens` contains feature screens, `src/navigation` defines typed React Navigation routes, `src/store` handles persistence, `src/data` contains editorial content, and `src/utils` contains calculations and device integrations.

## Validation

```sh
npx tsc --noEmit
npm test -- --runInBand
npm run lint
```

Calculator tests cover overnight costs, decimal input, return journeys, stop durations, selected participants and invalid input. Additional checks verify content identifiers and coordinates.

External reading links and directions need connectivity. Camera capture needs a physical device with a camera. User data is local to the installation; uninstalling the app removes it.

Navigation switches to a vertical rail when window width exceeds height. Layout responds to window resizing without assuming unreleased device dimensions.
