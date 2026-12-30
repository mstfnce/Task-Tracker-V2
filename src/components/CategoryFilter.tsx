import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { listLabel } from '../utils/list';

type Props = { categories: string[]; value: string | null; onChange: (value: string | null) => void };

export function CategoryFilter({ categories, value, onChange }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {[null, ...categories].map((item) => {
        const selected = item === value;
        return (
          <Pressable
            key={item ?? ''}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onChange(item)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.text, selected && styles.textSelected]} numberOfLines={1} adjustsFontSizeToFit>{item === null ? t('allCategories') : listLabel(item, t)}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    // Az listede eşit genişlikte yayılır, sığmayınca yana kayar.
    row: { flexGrow: 1, gap: 6, paddingHorizontal: 14, marginBottom: 6 },
    chip: { flexGrow: 1, flexBasis: 0, minWidth: 64, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderRadius: 20, backgroundColor: colors.soft },
    chipSelected: { backgroundColor: colors.strong },
    text: { fontSize: 13, fontWeight: '600', color: colors.text },
    textSelected: { color: colors.onStrong },
  });
