# Architecture

This is the architectural contract for all agents and the main thread. `.claude/rules/no-overhead.md` overrides any reflex to add structure.

A section that says "Not decided yet" is open. Do not fill it with an assumption. The spec or the ticket that makes the decision updates the section.

- **Platform and stack.** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.
- **Folder structure.** `App.tsx` shows the home screen. All other app code is in `src/`:
  - `data/`: the typed JSON. It contains no view code.
  - `domain/`: types and pure functions, with their tests. It does not import React or React Native. "Today" and the random source are arguments.
  - `components/`: the home screen and its parts.
  - `theme.ts`: the only place for colors, sizes, spacing, radius and motion values. Components contain no hardcoded values.
- **State and data.** The home screen holds the state in plain React state. There is no state library and no storage, so a restart resets the data. The JSON stores ages in days, and the app changes them to dates once, at launch. The monthly costs are not in the JSON: the app makes random amounts each time the drawer opens.
- **Error presentation.** There is no error screen, because the typed JSON ships with the app.
- **Testing.** Jest with the `jest-expo` preset. Expo SDK 58 and later need Jest 30.

Put a decision that is hard to reverse, surprising, and the result of a real trade-off in an ADR in `docs/adr/`. Put a constraint that cost a debug loop in `.claude/rules/known-constraints.md`.
