import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Fragment, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tipsData } from '../data';
import { monthlyCosts, randomAmounts, type MonthlyCosts } from '../domain/costs';
import { pickTip, type Tip } from '../domain/tip';
import { colors, radius, sizes, spacing, typography } from '../theme';
import { CostChart } from './cost-chart';
import { Drawer, DrawerItem } from './drawer';
import { PressScale } from './press-scale';

type Props = { today: Date; open: boolean; onOpenChange: (open: boolean) => void };

export function AiInsight({ today, open, onOpenChange }: Props) {
  const insets = useSafeAreaInsets();
  const [tip, setTip] = useState<Tip>();
  const [costs, setCosts] = useState<MonthlyCosts>();
  const title = useRef<ComponentRef<typeof Text>>(null);

  const show = () => {
    if (open) return;
    setTip(pickTip(tipsData, tip, Math.random));
    setCosts(monthlyCosts(randomAmounts(Math.random), today));
    onOpenChange(true);
  };

  return (
    <>
      <View aria-hidden={open} style={[styles.bar, { paddingBottom: insets.bottom + spacing.s }]}>
        <LinearGradient
          colors={[colors.backgroundClear, colors.background]}
          pointerEvents="none"
          style={styles.barFade}
        />
        <PressScale accessibilityLabel="AI insight" onPress={show} style={styles.button}>
          <SymbolView
            name={{ ios: 'sparkles', android: 'auto_awesome' }}
            size={sizes.icon}
            tintColor={colors.accent}
          />
          <Text dynamicTypeRamp="body" style={styles.buttonText}>
            AI insight
          </Text>
        </PressScale>
      </View>
      <Drawer
        open={open}
        onClose={() => onOpenChange(false)}
        onOpened={() => {
          if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
        }}
      >
        {tip && (
          <Fragment key={tip.title}>
            <DrawerItem index={0}>
              <View aria-hidden style={styles.tipPanel}>
                <SymbolView
                  name={tip.symbol as SymbolViewProps['name']}
                  size={sizes.tipIcon}
                  tintColor={colors.accent}
                />
              </View>
            </DrawerItem>
            <DrawerItem index={1}>
              <Text
                ref={title}
                accessibilityRole="header"
                dynamicTypeRamp="title1"
                style={styles.tipTitle}
              >
                {tip.title}
              </Text>
            </DrawerItem>
            <DrawerItem index={2}>
              <Text dynamicTypeRamp="body" style={styles.tipText}>
                {tip.text}
              </Text>
            </DrawerItem>
            {costs && (
              <DrawerItem index={3}>
                <CostChart costs={costs} />
              </DrawerItem>
            )}
          </Fragment>
        )}
      </Drawer>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { paddingHorizontal: spacing.l },
  barFade: { position: 'absolute', left: 0, right: 0, top: -spacing.l, height: spacing.l },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
    padding: spacing.m,
    minHeight: sizes.touchTarget,
    borderRadius: radius.row,
    backgroundColor: colors.surfaceRaised,
  },
  buttonText: { ...typography.bodyStrong, color: colors.text },
  tipPanel: {
    height: sizes.tipPanel,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.row,
    backgroundColor: colors.surfaceRaised,
  },
  tipTitle: { ...typography.large, color: colors.text },
  tipText: { ...typography.body, color: colors.textMuted },
});
