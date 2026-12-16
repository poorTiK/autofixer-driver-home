# Autofixer Driver Home

The home screen of a driver app. It shows the car status, the service items that need attention, and an "AI insight" drawer.

- **Users:** car owners.
- **Platform and stack:** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.

The drawer shows one tip and the monthly costs of the last 6 complete months. The amounts are random demo values.

## Decision note

The home screen shows the car photo, one summary of what needs attention, and four service items with the most urgent item first. It answers the first question of a driver, "Does my car need something now?", so the driver does not depend on another person. Each status has words and a color, so color is never the only signal. A service item changes to "Done" only after a second tap, which prevents a mistake. The tip and the monthly costs are in the "AI insight" drawer, because they are useful but not urgent; they are local demo data, and the app makes no LLM call.

## Run in the emulator

You need Node.js 22.13 or later (or 24.3 or later, or 26). The app runs in Expo Go, so you do not need a native build.

First, install the dependencies:

```bash
npm install
```

### iOS Simulator (macOS only)

1. Install Xcode, and install one iOS Simulator runtime in its settings.
2. Start the app:

   ```bash
   npx expo start --ios
   ```

3. If Expo asks to install Expo Go on the simulator, accept.

### Android emulator

Nobody tested the app on Android, because the development Mac has no Android SDK.

1. Install Android Studio, and create a virtual device in the Device Manager.
2. Start the virtual device.
3. Start the app:

   ```bash
   npx expo start --android
   ```

### Real phone

Install Expo Go for SDK 58, run `npx expo start`, and scan the QR code.

## Build and test

1. Check the types:

   ```bash
   npx tsc --noEmit
   ```

2. Run the tests:

   ```bash
   npx jest
   ```

## Development

Claude Code agents build this project, and a human reviews and merges every PR. See [the development workflow](docs/agents/workflow.md).
