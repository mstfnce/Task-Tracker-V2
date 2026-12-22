import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../context/SettingsContext';

export function TaskNotFound() {
  const router = useRouter();
  const { colors, t } = useSettings();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={{ color: colors.text }}>{t('notFound')}</Text>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        hitSlop={12}
      >
        <Text style={[styles.back, { color: colors.danger }]}>{t('back')}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  back: { fontSize: 18 },
});
