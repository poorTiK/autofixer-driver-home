export const colors = {
  background: '#0B0E11',
  // Not "transparent", which is black: the fade must keep the background hue.
  backgroundClear: '#0B0E1100',
  surface: '#161B20',
  surfaceRaised: '#212830',
  text: '#F3F5F7',
  textMuted: '#9BA7B3',
  ok: '#62C9A0',
  soon: '#EDB95E',
  overdue: '#FF8272',
} as const;

export const spacing = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { row: 12, button: 12 } as const;

export const motion = {
  press: { scale: 0.97, duration: 120 },
  statusDot: { duration: 200, easing: 'ease-out' },
  nextFade: { delay: 350, duration: 200 },
  rowMove: { delay: 250, duration: 400, dampingRatio: 1 },
} as const;

export const typography = {
  large: { fontSize: 28, fontWeight: '600' },
  body: { fontSize: 17, fontWeight: '400' },
  bodyStrong: { fontSize: 17, fontWeight: '600' },
  small: { fontSize: 13, fontWeight: '400' },
  smallStrong: { fontSize: 13, fontWeight: '600' },
} as const;

export const sizes = {
  icon: 24,
  statusDot: 8,
  // Android needs 48 dp. iOS needs 44 pt.
  touchTarget: 48,
  // Below this width, the text of a row goes above its button.
  rowTextMinWidth: 200,
  heroAspectRatio: 1.15,
  // Start and end, as parts of the photo height. A weaker fade puts the summary below 3:1 contrast.
  heroFade: [0.4, 0.8],
  heroTextOverlap: 88,
} as const;
