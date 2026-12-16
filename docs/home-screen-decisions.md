# Home screen: decision summary

This is the input for `/to-spec`. The human accepted these decisions on 2026-12-16. The terms are in `GLOSSARY.md`. The reason for the custom drawer is in `docs/adr/0001-custom-drawer.md`.

An item marked **(detail)** was not in the questions. It fills a small gap, and the human can change it in the spec review.

## Problem and goal

A driver does not know at a glance what the car needs, and depends on other people to find out. The app gives the driver independence: it opens on one screen that shows what the car needs now.

The mood is calm and confident: "my car is under control", not a spreadsheet.

## Scope

- One home screen and one drawer, for iOS and Android, in portrait. Dark theme only. English only.
- Data from local JSON.

**Out of scope:** a backend, login, real LLM calls, more than one screen, a light theme, storage between launches, undo, mileage changes, adding costs, and tablet layouts.

## Platform

- Expo SDK 58, the blank TypeScript template, and no Expo Router.
- The app must run in Expo Go. Both stores have Expo Go for SDK 58.
- Libraries: `react-native-reanimated` 4.7, `react-native-worklets`, `react-native-gesture-handler` 3.3, `react-native-safe-area-context`, `expo-image`, `expo-symbols`, `expo-haptics`, and `expo-linear-gradient`. Install them with `npx expo install`.
- Gesture Handler 3 uses hooks (`usePanGesture`), not the older `Gesture.Pan()` builder.
- No chart library, no state library, and no storage library.

## Domain rules

### Service items

| Service item | Distance interval | Time interval |
| --- | --- | --- |
| Oil | 15,000 km | 365 days |
| Brake pads | 40,000 km | none |
| Technical inspection | none | 365 days |
| Tyres | 40,000 km | 1,825 days |

These are demo values, not advice for a real car.

### Status

Calculate a status for each limit that the item has:

| Remaining | Status |
| --- | --- |
| Less than 0 km or 0 days | overdue |
| From 0 to 1,500 km, or from 0 to 30 days | soon |
| More than that | ok |

- The worse status sets the status of the item.
- The row shows the limit with the worse status. If both have the same status, it shows the limit with the larger used part.
- If the used parts are also equal, for example immediately after "Done", the row shows the distance. **(detail)**
- Count time in whole calendar days. **(detail)**

### Sort order

1. Status: overdue, soon, ok.
2. Used part of the interval, largest first. Use the limit that the row shows.
3. The order in the JSON.

### Summary

- An item needs attention when it is overdue or soon.
- Text: "2 things need attention", "1 thing needs attention", or "Your car is OK".
- The overall status is the worst status of all the items, and it sets the color of the summary.

### Done

"Done" sets the last service to the current mileage and today. The status, the sort order and the summary then update. It does not add a cost.

### Tip

Each opening of the drawer selects a random tip that is not the previous tip.

### Monthly costs

Show the 6 complete months before the current month. The chart title gives the average.

## Data

- The car: Volvo XC40, 84,200 km. The mileage is read-only.
- The JSON stores ages, not dates, for example `lastServiceDaysAgo`. The app changes them to dates once, at launch. The cost months count back from the current month.
- State stays in memory. A restart resets the demo.

| Service item | Last service | Text at launch |
| --- | --- | --- |
| Oil | at 68,000 km, 300 days ago | Overdue by 1,200 km |
| Technical inspection | 345 days ago | Due in 20 days |
| Tyres | at 60,000 km, 700 days ago | Due in 15,800 km |
| Brake pads | at 62,000 km | Due in 17,800 km |

- The launch summary is "2 things need attention", in the overdue color.
- Monthly costs, oldest first: €95, €180, €60, €310, €85, €122. The average is €142. **(detail)**
- There are 6 general tips. Each has a title, a text and a symbol.

## Screen

### Hero

- The car photo fills the top of the screen, edge to edge, and fades into the background.
- The summary is over the lower part, in the largest text. The make, the model and the mileage are below it.
- The human supplies `assets/images/car.jpg`. Until then, a car symbol on a plain panel takes its place.

### Service list

- Each row shows a symbol, the name, a status dot, and one line of text. The words also carry the status, so color is never the only signal.
- Only overdue and soon items have a "Done" button.

### Confirm step

1. The first tap changes the button in place from "Done" to "Confirm".
2. The second tap completes the item.
3. The button returns to "Done" after 3 seconds, or when the driver taps "Done" on a different item.
4. The app ignores a second tap in the first 300 ms.

### All-OK state

- The summary is "Your car is OK", in the ok color.
- A second line gives the first item in the sorted list: "Next: tyres in 15,800 km".
- The four rows stay visible, without buttons. There is no confetti.

### "AI insight" button

The button is fixed at the bottom, full width, above the home indicator. It uses `surfaceRaised` with an accent symbol.

### Drawer

- Order: tip image, tip title, tip text, chart.
- The tip image is one large symbol on a tinted panel.
- The chart has 6 bars, drawn with plain views. The amount is above each bar, and the month is below it.
- The driver closes the drawer with a drag, a tap on the backdrop, the Android back button, or a close button. **(detail: the close button, which also helps screen readers)**
- While the drawer is open, the screen reader reads only the drawer.

## Design tokens

All colors, sizes and spacing come from one theme file. Components contain no hardcoded values.

| Color | Value | Use |
| --- | --- | --- |
| `background` | `#0B0E11` | Screen |
| `surface` | `#161B20` | Rows, drawer |
| `surfaceRaised` | `#212830` | Buttons, tip panel |
| `text` | `#F3F5F7` | Main text |
| `textMuted` | `#9BA7B3` | Second text |
| `ok` | `#62C9A0` | Status only |
| `soon` | `#EDB95E` | Status only |
| `overdue` | `#FF8272` | Status only |
| `accent` | `#8FB8FF` | AI insight and chart only |

- **Contrast:** 6.1:1 or more for every text color on every surface. Text over the photo is not included, so the visual check must examine it.
- **Type:** the system font, sizes 28, 17 and 13, weights 400 and 600.
- **Spacing:** 4, 8, 12, 16, 24, 32 and 48. The screen edges use 16.
- **Corner radius:** 12 for rows and 24 for the drawer.
- **Touch targets:** 44 pt or more on iOS, and 48 dp or more on Android.
- **Large text:** the text follows the system text size, and the screen scrolls.
- **Icons:** one SF Symbol name and one Material Symbol name for each icon, through `expo-symbols`.

## Motion

Reanimated runs a spring for 1.5 times its `duration`.

| Motion | Value |
| --- | --- |
| Drawer opens | spring `{ duration: 400, dampingRatio: 1 }` |
| Drawer returns after a short drag | spring `{ duration: 300, dampingRatio: 0.8, velocity }` |
| Drawer closes | spring `{ duration: 300, dampingRatio: 1, velocity, overshootClamping: true }` |
| Drawer content | 50 ms stagger, 12 pt upward, spring `{ duration: 400, dampingRatio: 1 }`, with a fade |
| "Done": dot color | 200 ms ease-out |
| "Done": row moves | after 250 ms, spring `{ duration: 400, dampingRatio: 1 }` |
| Button press | scale 0.97, 120 ms |

- A drag closes the drawer when its projected end is past 40% of the drawer height, so a quick flick also closes it. **(detail)**
- The drawer surface extends below the screen edge, so the overshoot does not show a gap. **(detail)**
- **Reduce motion:** the drawer and its content only fade. The row changes position without movement. The dot color still animates.

## Haptics

- A success haptic on the confirmed "Done".
- A light impact when a dragged drawer returns to its open position.
- No other haptics.

## Code structure

- One `src/` folder: `data/` (JSON), `domain/` (types and pure functions), `components/`, and one `theme.ts`. `App.tsx` shows the home screen.
- State is plain React state in the home screen.
- The JSON is typed and ships with the app, so there is no error screen.
- The first code ticket records these decisions in `.claude/rules/architecture.md`, which still says "Not decided yet" for them.

## Tests

- **One seam:** the public functions of `domain/`. Test the status, the sort order, the summary, "Done", the tip selection, and the cost months.
- "Today" is always an argument. The random source for the tip is also an argument. **(detail)**
- Test the limits: exactly 0 and 1,500 km, exactly 0 and 30 days, and one step past each.
- The visual check and the human's manual test cover the confirm step, the motion, the haptics and the layout.
- Judge the feel of the motion on a real phone. The simulator has no haptics.
