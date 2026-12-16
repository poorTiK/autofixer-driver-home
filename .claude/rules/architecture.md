# Architecture

This is the architectural contract for all agents and the main thread. `.claude/rules/no-overhead.md` overrides any reflex to add structure.

A section that says "Not decided yet" is open. Do not fill it with an assumption. The spec or the ticket that makes the decision updates the section.

- **Platform and stack.** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.
- **Folder structure.** Not decided yet.
- **State and data.** The data is local JSON. There is no backend. The state management is not decided yet.
- **Error presentation.** Not decided yet.
- **Testing.** Jest with the `jest-expo` preset. Expo SDK 58 and later need Jest 30.

Put a decision that is hard to reverse, surprising, and the result of a real trade-off in an ADR in `docs/adr/`. Put a constraint that cost a debug loop in `.claude/rules/known-constraints.md`.
