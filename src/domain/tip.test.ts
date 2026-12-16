import { tipsData } from '../data';
import { pickTip } from './tip';

const tips = ['a', 'b', 'c'].map((title) => ({ title, text: '', symbol: { ios: '', android: '' } }));
const [a, b, c] = tips;

describe('the first tip', () => {
  test.each([
    [0, a],
    [0.5, b],
    [0.999, c],
  ])('with the random value %d can be any tip', (random, expected) => {
    expect(pickTip(tips, undefined, () => random)).toBe(expected);
  });
});

describe('the next tip', () => {
  test.each([
    [a, 0, b],
    [a, 0.999, c],
    [b, 0, a],
    [b, 0.5, c],
    [c, 0, a],
    [c, 0.999, b],
  ])('is never the previous tip (case %#)', (previous, random, expected) => {
    expect(pickTip(tips, previous, () => random)).toBe(expected);
  });
});

test('the data has 6 different tips, each with a title, a text and a symbol', () => {
  expect(new Set(tipsData.map((tip) => tip.title)).size).toBe(6);
  for (const { title, text, symbol } of tipsData) {
    expect([title, text, symbol.ios, symbol.android]).not.toContain('');
  }
});
