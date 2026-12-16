export type MonthlyCost = { month: Date; amount: number };

export type MonthlyCosts = { months: MonthlyCost[]; average: number };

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
