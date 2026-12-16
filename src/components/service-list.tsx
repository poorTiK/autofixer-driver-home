import * as Haptics from 'expo-haptics';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View, type PressableProps } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { describeItem, describeLimit, type AssessedItem, type ServiceItem } from '../domain/service';
import { colors, motion, radius, sizes, spacing, typography } from '../theme';
import { PressScale } from './press-scale';

const icons: Record<ServiceItem['id'], SymbolViewProps['name']> = {
  oil: { ios: 'oilcan.fill', android: 'oil_barrel' },
  brakePads: { ios: 'brakesignal', android: 'album' },
  technicalInspection: { ios: 'checklist', android: 'checklist' },
  // The SF Symbol "tire" needs iOS 18, and the app supports iOS 16.4.
  tyres: { ios: 'circle.circle.fill', android: 'tire_repair' },
};

const CONFIRM_GUARD_MS = 300;
const CONFIRM_TIMEOUT_MS = 3_000;

export const rowMove = LinearTransition.springify()
  .delay(motion.rowMove.delay)
  .duration(motion.rowMove.duration)
  .dampingRatio(motion.rowMove.dampingRatio);

const buttonLabel = (action: 'Done' | 'Confirm', item: ServiceItem) => `${action}, ${item.name}`;

type Props = { items: AssessedItem[]; onDone: (id: ServiceItem['id']) => void };

export function ServiceList({ items, onDone }: Props) {
  const [confirming, setConfirming] = useState<{ id: ServiceItem['id']; since: number }>();

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(undefined), CONFIRM_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [confirming]);

  const handlePress = (item: ServiceItem, touchTime: number) => {
    if (confirming?.id !== item.id) {
      setConfirming({ id: item.id, since: touchTime });
      // Queued, because VoiceOver can drop an announcement that comes directly after a tap.
      AccessibilityInfo.announceForAccessibilityWithOptions(buttonLabel('Confirm', item), {
        queue: true,
      });
      return;
    }
    // Touch times, because a busy JS thread can handle two slow taps at almost the same moment.
    if (touchTime - confirming.since < CONFIRM_GUARD_MS) return;
    setConfirming(undefined);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onDone(item.id);
  };

  return (
    <View style={styles.list}>
      {items.map((assessed) => (
        <ServiceRow
          key={assessed.item.id}
          assessed={assessed}
          confirming={confirming?.id === assessed.item.id}
          onPress={({ nativeEvent }) => handlePress(assessed.item, nativeEvent.timestamp)}
        />
      ))}
    </View>
  );
}

type RowProps = { assessed: AssessedItem; confirming: boolean; onPress: PressableProps['onPress'] };

function ServiceRow({ assessed, confirming, onPress }: RowProps) {
  const { item, limit } = assessed;
  const action = confirming ? 'Confirm' : 'Done';
  return (
    <Animated.View layout={rowMove} style={styles.row}>
      <View accessible accessibilityLabel={describeItem(assessed)} style={styles.info}>
        <SymbolView name={icons[item.id]} size={sizes.icon} tintColor={colors.textMuted} />
        <View style={styles.content}>
          <Text dynamicTypeRamp="body" style={styles.name}>
            {item.name}
          </Text>
          <View style={styles.status}>
            {/* A CSS transition, because it also runs when reduce motion is on. */}
            <Animated.View
              style={[
                styles.dot,
                {
                  backgroundColor: colors[limit.status],
                  transitionProperty: 'backgroundColor',
                  transitionDuration: motion.statusDot.duration,
                  transitionTimingFunction: motion.statusDot.easing,
                },
              ]}
            />
            <Text
              dynamicTypeRamp="footnote"
              style={[styles.limit, limit.status !== 'ok' && { color: colors[limit.status] }]}
            >
              {describeLimit(limit)}
            </Text>
          </View>
        </View>
      </View>
      {limit.status !== 'ok' && (
        <PressScale
          accessibilityLabel={buttonLabel(action, item)}
          onPress={onPress}
          style={styles.button}
        >
          {/* Reserves the width of the longer label, so that the button keeps its size. */}
          <Text dynamicTypeRamp="footnote" style={[styles.buttonText, styles.widthOnly]}>
            Confirm
          </Text>
          <Text dynamicTypeRamp="footnote" style={styles.buttonText}>
            {action}
          </Text>
        </PressScale>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.l, gap: spacing.s },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    borderRadius: radius.row,
    backgroundColor: colors.surface,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.l,
    flex: 1,
    minWidth: sizes.rowTextMinWidth,
  },
  content: { flex: 1, gap: spacing.xs },
  name: { ...typography.bodyStrong, color: colors.text },
  status: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.s },
  dot: { width: sizes.statusDot, height: sizes.statusDot, borderRadius: sizes.statusDot / 2 },
  limit: { ...typography.small, color: colors.textMuted, flexShrink: 1 },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.touchTarget,
    // The button extends into the row padding, so that rows with and without it have the same height.
    marginVertical: -spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.l,
    borderRadius: radius.row,
    backgroundColor: colors.surfaceRaised,
  },
  buttonText: { ...typography.smallStrong, color: colors.text },
  widthOnly: { height: 0, opacity: 0 },
});
