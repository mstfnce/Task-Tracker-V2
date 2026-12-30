import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import type { Category } from '../types/task';

type Props = { categories: readonly Category[]; value: Category | null; onChange: (value: Category | null) => void };

export function CategoryFilter({ categories, value, onChange }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();

  return (
    <View style={styles.row}>
      {[null, ...categories].map((item) => {
        const selected = item === value;
        return (
          <Pressable
            key={item ?? 'all'}
            style={[styles.chip, selected && styles.chipSelected]}
            onPress={() => onChange(item)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.text, selected && styles.textSelected]} numberOfLines={1} adjustsFontSizeToFit>{t(item ?? 'allCategories')}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: 6, marginHorizontal: 14, marginBottom: 6 },
    chip: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderRadius: 20, backgroundColor: colors.soft },
    chipSelected: { backgroundColor: colors.strong },
    text: { fontSize: 13, fontWeight: '600', color: colors.text },
    textSelected: { color: colors.onStrong },
  });
