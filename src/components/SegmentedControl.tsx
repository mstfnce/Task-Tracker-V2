import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

type Props<T extends string> = {
  options: { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            style={[styles.option, selected && styles.selected]}
            onPress={() => onChange(option.key)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignSelf: 'stretch',
      height: 46,
      padding: 3,
      borderRadius: 12,
      backgroundColor: colors.soft,
    },
    option: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
    selected: { backgroundColor: colors.accent },
    label: { fontSize: 14, fontWeight: '500', color: colors.text },
    labelSelected: { fontWeight: 'bold', color: colors.onAccent },
  });
