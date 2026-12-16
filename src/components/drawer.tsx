import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState, type ReactNode } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  type PanGestureActiveEvent,
} from 'react-native-gesture-handler';
import Animated, {
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { colors, motion, radius, sizes, spacing } from '../theme';
import { PressScale } from './press-scale';

// Reanimated skips animations under reduce motion, and that also removes the fades.
const reduceMotion = ReduceMotion.Never;

type Props = {
  open: boolean;
  onClose: () => void;
  onOpened: () => void;
  children: ReactNode;
};

export function Drawer({ open, onClose, onOpened, children }: Props) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const scrollable = contentHeight > Math.ceil(viewportHeight);

  // 0 is open and 1 is closed, as a part of the drawer height.
  const position = useSharedValue(1);
  const height = useSharedValue(1);
  const dragStart = useSharedValue(0);
  const closing = useSharedValue(false);

  if (open && !mounted) setMounted(true);

  const close = (velocity = 0) => {
    'worklet';
    closing.set(true);
    scheduleOnRN(onClose);
    position.set(
      withSpring(1, { ...motion.drawer.close, velocity, reduceMotion }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      }),
    );
  };

  useEffect(() => {
    if (!open) return;
    closing.set(false);
    position.set(
      withSpring(0, { ...motion.drawer.open, reduceMotion }, (finished) => {
        if (finished) scheduleOnRN(onOpened);
      }),
    );
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => back.remove();
    // The other values do not change while the drawer is open.
  }, [open]);

  const startDrag = (event: PanGestureActiveEvent) => {
    'worklet';
    dragStart.set(position.get() * height.get() - event.translationY);
  };
  const moveDrag = (event: PanGestureActiveEvent) => {
    'worklet';
    if (closing.get()) return;
    const offset = dragStart.get() + event.translationY;
    const { maxPullUp } = motion.drawer;
    const resisted = offset < 0 ? (maxPullUp * offset) / (maxPullUp - offset) : offset;
    position.set(Math.min(resisted / height.get(), 1));
  };
  const endDrag = (event: PanGestureActiveEvent & { canceled: boolean }) => {
    'worklet';
    if (closing.get()) return;
    const velocity = event.velocityY / height.get();
    const projectedEnd = position.get() + velocity * motion.drawer.projection;
    if (!event.canceled && projectedEnd > motion.drawer.closeAt) {
      close(velocity);
      return;
    }
    position.set(withSpring(0, { ...motion.drawer.return, velocity, reduceMotion }));
    scheduleOnRN(impactAsync, ImpactFeedbackStyle.Light);
  };
  // The content scrolls when it does not fit. Then only the header drags the drawer.
  const contentDrag = usePanGesture({
    enabled: !scrollable,
    onActivate: startDrag,
    onUpdate: moveDrag,
    onDeactivate: endDrag,
  });
  const headerDrag = usePanGesture({
    onActivate: startDrag,
    onUpdate: moveDrag,
    onDeactivate: endDrag,
  });

  const backdropStyle = useAnimatedStyle(() => ({ opacity: 1 - position.get() }));
  const sheetStyle = useAnimatedStyle(() =>
    reduced
      ? { opacity: 1 - position.get() }
      : { transform: [{ translateY: `${position.get() * 100}%` }] },
  );

  if (!open && !mounted) return null;

  return (
    <View
      accessibilityElementsHidden={!open}
      accessibilityViewIsModal={open}
      importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      onAccessibilityEscape={() => close()}
      pointerEvents={open ? 'auto' : 'none'}
      style={[styles.container, { paddingTop: insets.top + spacing.l }]}
    >
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={() => close()}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}
        style={[styles.sheet, sheetStyle]}
      >
        <View style={styles.surface} />
        <GestureDetector gesture={headerDrag}>
          <View style={styles.header}>
            <View style={styles.handle} />
            <PressScale
              accessibilityLabel="Close AI insight"
              onPress={() => close()}
              style={styles.closeTarget}
            >
              <View style={styles.closeButton}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close' }}
                  size={sizes.closeIcon}
                  tintColor={colors.text}
                  weight="semibold"
                />
              </View>
            </PressScale>
          </View>
        </GestureDetector>
        <GestureDetector gesture={contentDrag}>
          <View style={styles.body}>
            <ScrollView
              contentContainerStyle={[
                styles.content,
                { paddingBottom: insets.bottom + spacing.xl },
              ]}
              onContentSizeChange={(_, contentSize) => setContentHeight(contentSize)}
              onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
              scrollEnabled={scrollable}
            >
              {children}
            </ScrollView>
          </View>
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

type DrawerItemProps = { index: number; style?: StyleProp<ViewStyle>; children: ReactNode };

export function DrawerItem({ index, style, children }: DrawerItemProps) {
  const { stagger, offset, duration, dampingRatio } = motion.drawerItem;
  const translateY = useReducedMotion() ? 0 : offset;
  return (
    <Animated.View
      entering={FadeInDown.withInitialValues({ transform: [{ translateY }] })
        .delay(index * stagger)
        .springify(duration)
        .dampingRatio(dampingRatio)
        .reduceMotion(reduceMotion)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  sheet: { flexShrink: 1 },
  // Twice the height, so that the spring overshoot shows no gap below the drawer.
  surface: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '200%',
    borderTopLeftRadius: radius.drawer,
    borderTopRightRadius: radius.drawer,
    backgroundColor: colors.surface,
  },
  header: { alignItems: 'flex-end', paddingTop: spacing.s, paddingHorizontal: spacing.s },
  handle: {
    position: 'absolute',
    top: spacing.s,
    alignSelf: 'center',
    width: sizes.drawerHandle.width,
    height: sizes.drawerHandle.height,
    borderRadius: sizes.drawerHandle.height / 2,
    backgroundColor: colors.textMuted,
  },
  closeTarget: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    width: sizes.closeButton,
    height: sizes.closeButton,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sizes.closeButton / 2,
    backgroundColor: colors.surfaceRaised,
  },
  body: { flexShrink: 1 },
  content: { gap: spacing.l, paddingTop: spacing.s, paddingHorizontal: spacing.l },
});
