# Build a custom drawer instead of the native bottom sheet

The drawer needs exact spring values and a staggered entrance, because motion is a main goal of this demo. The native `BottomSheet` from `@expo/ui` has no documented spring setting, so we build the drawer with Reanimated and Gesture Handler.

## Consequences

The app must supply what the native sheet gives at no cost: the backdrop, the drag to close, the Android back button, and the screen reader focus.
