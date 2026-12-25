import { StyleSheet, Text, View } from 'react-native';

import { useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

// Bölüm başlığı: görev adlarından büyük, yanında adet rozeti ve satır sonuna uzanan çizgi.
export function SectionHeader({ title, count }: { title: string; count: number }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={`${title}: ${count}`}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.badge}>
        <Text style={styles.count}>{count}</Text>
      </View>
      <View style={styles.line} />
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28, marginBottom: 2 },
    title: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5, color: colors.text },
    badge: {
      minWidth: 28,
      height: 28,
      paddingHorizontal: 8,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.strong,
    },
    count: { fontSize: 14, fontWeight: '800', color: colors.onStrong },
    line: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.border },
  });
