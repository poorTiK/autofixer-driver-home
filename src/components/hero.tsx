import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { formatKm, type Summary } from '../domain/service';
import { colors, motion, sizes, spacing, typography } from '../theme';
import { rowMove } from './service-list';

const nextFade = FadeIn.delay(motion.nextFade.delay).duration(motion.nextFade.duration);

type Props = {
  car: { make: string; model: string; mileage: number };
  summary: Summary;
};

export function Hero({ car, summary }: Props) {
  return (
    <View>
      <View style={styles.photo}>
        <Image source={require('../../assets/images/car.jpg')} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={[colors.backgroundClear, colors.background]}
          locations={sizes.heroFade}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.text}>
        <Text
          accessibilityRole="header"
          dynamicTypeRamp="title1"
          style={[styles.summary, { color: colors[summary.status] }]}
        >
          {summary.text}
        </Text>
        {summary.next && (
          <Animated.Text dynamicTypeRamp="body" entering={nextFade} style={styles.next}>
            {summary.next}
          </Animated.Text>
        )}
        {/* Moves with the rows. If it moved before them, the first row would cover it. */}
        <Animated.View layout={rowMove} style={styles.carText}>
          <Text dynamicTypeRamp="body" style={styles.car}>
            {car.make} {car.model}
          </Text>
          <Text dynamicTypeRamp="body" style={styles.mileage}>
            {formatKm(car.mileage)}
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { aspectRatio: sizes.heroAspectRatio },
  // The text overlaps the photo from a fixed line and grows downward, so large text never covers the car.
  text: { marginTop: -sizes.heroTextOverlap, paddingHorizontal: spacing.l, gap: spacing.xs },
  summary: typography.large,
  next: { ...typography.body, color: colors.text },
  carText: { gap: spacing.xs },
  car: { ...typography.bodyStrong, color: colors.text },
  mileage: { ...typography.body, color: colors.textMuted },
});
