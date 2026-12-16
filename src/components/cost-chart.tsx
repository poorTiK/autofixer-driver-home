import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { formatEuros, type MonthlyCosts } from '../domain/costs';
import { colors, motion, sizes, spacing, typography } from '../theme';

export function CostChart({ costs }: { costs: MonthlyCosts }) {
  const { width, fontScale } = useWindowDimensions();
  // A CSS animation does not obey reduce motion by itself.
  const reduced = useReducedMotion();
  const { delay, stagger, duration, easing } = motion.chartBar;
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
        {costs.months.map(({ month, amount }, index) => (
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
            <Animated.View
              style={[
                styles.bar,
                { height: (amount / max) * sizes.chartBarMaxHeight },
                !reduced && {
                  animationName: {
                    from: { transform: [{ scaleY: 0 }] },
                    to: { transform: [{ scaleY: 1 }] },
                  },
                  animationDelay: delay + index * stagger,
                  animationDuration: duration,
                  animationTimingFunction: easing,
                  animationFillMode: 'backwards',
                },
              ]}
            />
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
  bar: { alignSelf: 'stretch', transformOrigin: 'bottom', backgroundColor: colors.accent },
  month: { ...typography.small, color: colors.textMuted },
});
