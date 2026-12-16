# Autofixer Driver Home

The home screen of a driver app. It shows the car status, the service items that need attention, and an "AI Insights" drawer.

- **Users:** car owners.
- **Platform and stack:** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.

## Build and test

The repo has no app code yet. The first code ticket makes these commands work.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Check the types:

   ```bash
   npx tsc --noEmit
   ```

3. Run the tests:

   ```bash
   npx jest
   ```

## Development

Claude Code agents build this project, and a human reviews and merges every PR. See [the development workflow](docs/agents/workflow.md).
