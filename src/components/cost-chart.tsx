import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { formatEuros, type MonthlyCosts } from '../domain/costs';
import { colors, sizes, spacing, typography } from '../theme';

export function CostChart({ costs }: { costs: MonthlyCosts }) {
  const { width, fontScale } = useWindowDimensions();
  // Large text does not fit 6 amounts side by side, so the bars go on more rows.
  const fits = (columns: number) =>
    (width - 2 * spacing.l) / columns >= sizes.chartColumn * fontScale;
  const columns = [6, 3].find(fits) ?? 2;
  const max = Math.max(...costs.months.map(({ amount }) => amount));

  return (
    <View style={styles.chart}>
      <Text accessibilityRole="header" dynamicTypeRamp="body" style={styles.title}>
        Average: {formatEuros(costs.average)} per month
      </Text>
      <View style={styles.bars}>
        {costs.months.map(({ month, amount }) => (
          <View
            key={month.getTime()}
            accessible
            accessibilityLabel={`${month.toLocaleDateString('en-US', { month: 'long' })}, ${formatEuros(amount)}`}
            // Rounded down, because a fraction can move the last column to the next row.
            style={[styles.column, { width: `${Math.floor(100 / columns)}%` }]}
          >
            <Text dynamicTypeRamp="footnote" style={styles.amount}>
              {formatEuros(amount)}
            </Text>
            <View style={[styles.bar, { height: (amount / max) * sizes.chartBarMaxHeight }]} />
            <Text dynamicTypeRamp="footnote" style={styles.month}>
              {month.toLocaleDateString('en-US', { month: 'short' })}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: spacing.m },
  title: { ...typography.bodyStrong, color: colors.text },
  bars: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    rowGap: spacing.l,
  },
  column: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xs },
  amount: { ...typography.smallStrong, color: colors.text },
  bar: { alignSelf: 'stretch', backgroundColor: colors.accent },
  month: { ...typography.small, color: colors.textMuted },
});
