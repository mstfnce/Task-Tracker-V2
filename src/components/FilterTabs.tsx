import { Pressable, StyleSheet, Text, View } from 'react-native';

export type Filter = 'all' | 'active' | 'completed';

const TABS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

type Props = { value: Filter; onChange: (filter: Filter) => void };

export function FilterTabs({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const selected = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, selected && styles.selected]}
            onPress={() => onChange(tab.key)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Text style={styles.label}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    height: 44,
    marginTop: 24,
    marginHorizontal: 24,
    padding: 3,
    borderRadius: 12,
    backgroundColor: '#B4B4B4',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  selected: { backgroundColor: '#FFFFFF' },
  label: { fontSize: 14, fontWeight: '500', textTransform: 'uppercase' },
});
