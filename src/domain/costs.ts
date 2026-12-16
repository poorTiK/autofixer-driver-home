export type MonthlyCost = { month: Date; amount: number };

export type MonthlyCosts = { months: MonthlyCost[]; average: number };

const COST_MONTHS = 6;
const DEMO_AMOUNT = { min: 50, max: 350 };

export const randomAmounts = (random: () => number) =>
  Array.from(
    { length: COST_MONTHS },
    () => DEMO_AMOUNT.min + Math.floor(random() * (DEMO_AMOUNT.max - DEMO_AMOUNT.min + 1)),
  );

/** The amounts are of the complete months before the current month, oldest first. */
export function monthlyCosts(amounts: number[], today: Date): MonthlyCosts {
  const months = amounts.map((amount, index) => ({
    month: new Date(today.getFullYear(), today.getMonth() - amounts.length + index, 1),
    amount,
  }));
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  return { months, average: Math.round(total / amounts.length) };
}

export const formatEuros = (amount: number) => `€${amount.toLocaleString('en-US')}`;
