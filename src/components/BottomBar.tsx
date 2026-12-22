import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { TranslationKey } from '../i18n/translations';
import type { Colors } from '../theme/colors';

const LABELS: Record<string, TranslationKey> = {
  index: 'plan',
  history: 'historyTab',
  notes: 'notes',
  settings: 'settings',
};

export function BottomBar({ state, navigateToTab }: BottomTabBarProps) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const tabs = state.routes.map((route, index) => {
    const selected = state.index === index;
    return (
      <Pressable
        key={route.key}
        style={styles.tab}
        onPress={() => navigateToTab(route.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
      >
        <Text style={[styles.label, selected && styles.selected]} numberOfLines={1}>
          {t(LABELS[route.name])}
        </Text>
      </Pressable>
    );
  });

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
      {tabs.slice(0, 2)}
      <Pressable
        style={styles.add}
        onPress={() => router.push('/task/new')}
        accessibilityRole="button"
        accessibilityLabel={t('addTask')}
      >
        <Text style={styles.plus}>+</Text>
      </Pressable>
      {tabs.slice(2)}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 8,
      paddingHorizontal: 6,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
    label: { fontSize: 13, fontWeight: '600', color: colors.muted },
    selected: { color: colors.text },
    add: {
      width: 54,
      height: 54,
      marginHorizontal: 4,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.strong,
    },
    plus: { fontSize: 28, lineHeight: 32, color: colors.onStrong },
  });
