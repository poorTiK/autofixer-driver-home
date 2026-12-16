# Autofixer Driver Home

The home screen of a driver app. It shows the car status, the service items that need attention, and an "AI insight" drawer.

- **Users:** car owners.
- **Platform and stack:** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.

The drawer shows one tip and the monthly costs of the last 6 complete months. The amounts are random demo values.

## Run

You need Expo Go for SDK 58 on an iOS or Android device, or on a simulator.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npx expo start
   ```

3. Scan the QR code with the phone, or press `i` to open the iOS Simulator.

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
