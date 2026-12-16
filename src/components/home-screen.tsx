import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { carData, serviceItemsData } from '../data';
import { assessServiceItems, createServiceItems, markDone, summarize } from '../domain/service';
import { colors, spacing } from '../theme';
import { AiInsight } from './ai-insight';
import { Hero } from './hero';
import { ServiceList } from './service-list';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [today] = useState(() => new Date());
  const [items, setItems] = useState(() => createServiceItems(serviceItemsData, today));
  const [insightOpen, setInsightOpen] = useState(false);
  const assessed = assessServiceItems(items, carData.mileage, today);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        accessibilityElementsHidden={insightOpen}
        importantForAccessibility={insightOpen ? 'no-hide-descendants' : 'auto'}
      >
        <Hero car={carData} summary={summarize(assessed)} />
        <ServiceList
          items={assessed}
          onDone={(id) => setItems((current) => markDone(current, id, carData.mileage, today))}
        />
      </ScrollView>
      {/* Keeps the status bar readable when text scrolls below it. */}
      <LinearGradient
        colors={[colors.background, colors.backgroundClear]}
        pointerEvents="none"
        style={[styles.statusBarFade, { height: insets.top + spacing.l }]}
      />
      <AiInsight today={today} open={insightOpen} onOpenChange={setInsightOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.xl, paddingBottom: spacing.l },
  statusBarFade: { position: 'absolute', top: 0, left: 0, right: 0 },
});
