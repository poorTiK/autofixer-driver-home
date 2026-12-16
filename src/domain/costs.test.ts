import { monthlyCostsData } from '../data';
import { formatEuros, monthlyCosts } from './costs';

const amounts = [95, 180, 60, 310, 85, 122];
const month = (year: number, monthIndex: number) => new Date(year, monthIndex, 1);

describe('monthly costs', () => {
  test('are of the 6 months before the current month, oldest first', () => {
    const { months } = monthlyCosts(amounts, new Date(2026, 11, 16));

    expect(months).toEqual([
      { month: month(2026, 5), amount: 95 },
      { month: month(2026, 6), amount: 180 },
      { month: month(2026, 7), amount: 60 },
      { month: month(2026, 8), amount: 310 },
      { month: month(2026, 9), amount: 85 },
      { month: month(2026, 10), amount: 122 },
    ]);
  });

  test('cross a change of year, also from the last day of a long month', () => {
    const { months } = monthlyCosts(amounts, new Date(2027, 2, 31));

    expect(months.map((cost) => cost.month)).toEqual([
      month(2026, 8),
      month(2026, 9),
      month(2026, 10),
      month(2026, 11),
      month(2027, 0),
      month(2027, 1),
    ]);
  });

  test('have an average in whole euros', () => {
    expect(monthlyCosts(amounts, new Date(2026, 11, 16)).average).toBe(142);
    expect(monthlyCosts([100, 101], new Date(2026, 11, 16)).average).toBe(101);
  });
});

test('an amount is in euros, with a separator for thousands', () => {
  expect(formatEuros(95)).toBe('€95');
  expect(formatEuros(1_200)).toBe('€1,200');
});

test('the data gives an average of €142', () => {
  expect(monthlyCostsData).toHaveLength(6);
  expect(monthlyCosts(monthlyCostsData, new Date(2026, 11, 16)).average).toBe(142);
});
