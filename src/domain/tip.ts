export type Tip = { title: string; text: string; symbol: { ios: string; android: string } };

export function pickTip(tips: Tip[], previous: Tip | undefined, random: () => number): Tip {
  const candidates = tips.filter((tip) => tip !== previous);
  return candidates[Math.floor(random() * candidates.length)];
}
