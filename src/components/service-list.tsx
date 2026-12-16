import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { describeItem, describeLimit, type AssessedItem, type ServiceItem } from '../domain/service';
import { colors, radius, sizes, spacing, typography } from '../theme';

const icons: Record<ServiceItem['id'], SymbolViewProps['name']> = {
  oil: { ios: 'oilcan.fill', android: 'oil_barrel' },
  brakePads: { ios: 'brakesignal', android: 'album' },
  technicalInspection: { ios: 'checklist', android: 'checklist' },
  // The SF Symbol "tire" needs iOS 18, and the app supports iOS 16.4.
  tyres: { ios: 'circle.circle.fill', android: 'tire_repair' },
};

export function ServiceList({ items }: { items: AssessedItem[] }) {
  return (
    <View style={styles.list}>
      {items.map((assessed) => (
        <ServiceRow key={assessed.item.id} assessed={assessed} />
      ))}
    </View>
  );
}

function ServiceRow({ assessed }: { assessed: AssessedItem }) {
  const { item, limit } = assessed;
  return (
    <View accessible accessibilityLabel={describeItem(assessed)} style={styles.row}>
      <SymbolView name={icons[item.id]} size={sizes.icon} tintColor={colors.textMuted} />
      <View style={styles.content}>
        <Text dynamicTypeRamp="body" style={styles.name}>
          {item.name}
        </Text>
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: colors[limit.status] }]} />
          <Text
            dynamicTypeRamp="footnote"
            style={[styles.limit, limit.status !== 'ok' && { color: colors[limit.status] }]}
          >
            {describeLimit(limit)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.l, gap: spacing.s },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    borderRadius: radius.row,
    backgroundColor: colors.surface,
  },
  content: { flex: 1, gap: spacing.xs },
  name: { ...typography.bodyStrong, color: colors.text },
  status: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.s },
  dot: { width: sizes.statusDot, height: sizes.statusDot, borderRadius: sizes.statusDot / 2 },
  limit: { ...typography.small, color: colors.textMuted, flexShrink: 1 },
});
