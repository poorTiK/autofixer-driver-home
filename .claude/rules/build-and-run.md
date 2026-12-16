# Build and run

The `implement-issue` skill runs every command in the "Build" and "Test" sections before it opens a PR. Give each command in a code block, ready to run from the repo root.

The first code ticket adds the Expo app, TypeScript, `jest-expo`, `jest` and `@types/jest`. Until then, these commands do not work. In a new clone, run `npm install` first.

## Build

```bash
npx tsc --noEmit
```

## Test

```bash
npx jest
```

## Visual check

Do this check for each ticket that changes the screen. Do it after the build and the tests pass, and before you open the PR.

1. Start the app in the iOS Simulator, on one small iPhone and one large iPhone.
2. Take a screenshot of each state that the ticket changes, for example the drawer open and closed.
3. If the ticket or its spec has a design, compare each screenshot with it.
4. Examine each screenshot for these problems:
   - **Spacing:** uneven gaps or margins, misaligned edges, clipped or overlapping content, and content below the notch or the home indicator.
   - **Hierarchy:** the most important item does not stand out, or items of equal importance have different size or weight.
   - **Colors:** text contrast below 4.5:1 (3:1 for large text), a status color with two meanings, or a color outside the app's palette.
5. Fix each problem that the ticket causes. Then do steps 1 to 4 again, for a maximum of three rounds.
6. Put the problems, the fixes, and the problems that remain in the "Manual test" section of the PR.

Report a problem that the ticket did not cause. Do not fix it in the same PR.

The check covers iOS only, because the development Mac has no Android SDK. The manual test in the PR must include Android.

## Limits for agents

- The agent builds, tests, and does the visual check. The human makes the final decision on the result.
- A green build does not prove that a change on the screen is correct. Give the human a numbered manual test, and give each step its expected outcome.
- Do not run `jest --watchAll`. It does not exit. The Expo docs use it as the default `test` script.
