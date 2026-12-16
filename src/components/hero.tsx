import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { formatKm, type Status } from '../domain/service';
import { colors, sizes, spacing, typography } from '../theme';

type Props = {
  car: { make: string; model: string; mileage: number };
  summary: { status: Status; text: string };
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
        <Text dynamicTypeRamp="body" style={styles.car}>
          {car.make} {car.model}
        </Text>
        <Text dynamicTypeRamp="body" style={styles.mileage}>
          {formatKm(car.mileage)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { aspectRatio: sizes.heroAspectRatio },
  // The text overlaps the photo from a fixed line and grows downward, so large text never covers the car.
  text: { marginTop: -sizes.heroTextOverlap, paddingHorizontal: spacing.l, gap: spacing.xs },
  summary: typography.large,
  car: { ...typography.bodyStrong, color: colors.text },
  mileage: { ...typography.body, color: colors.textMuted },
});
