import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SegmentedControl } from '../components/SegmentedControl';
import { LANGUAGES, THEMES, useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { settings, setSetting, t } = useSettings();
  const languageLabels = { system: t('system'), tr: 'Türkçe', en: 'English' };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.actions}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={12}>
          <Text style={styles.back}>{t('back')}</Text>
        </Pressable>
      </View>
      <View style={styles.content}>
        <Text style={styles.heading} accessibilityRole="header">
          {t('settings')}
        </Text>
        <Text style={styles.section}>{t('theme')}</Text>
        <SegmentedControl
          options={THEMES.map((key) => ({ key, label: t(key) }))}
          value={settings.theme}
          onChange={(value) => setSetting('theme', value)}
        />
        <Text style={styles.section}>{t('language')}</Text>
        <SegmentedControl
          options={LANGUAGES.map((key) => ({ key, label: languageLabels[key] }))}
          value={settings.language}
          onChange={(value) => setSetting('language', value)}
        />
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1 },
    actions: { flexDirection: 'row', padding: 16 },
    back: { fontSize: 18, color: colors.danger },
    content: { paddingHorizontal: 24 },
    heading: { marginTop: 8, fontSize: 30, fontWeight: 'bold', color: colors.text },
    section: { marginTop: 24, marginBottom: 8, fontSize: 14, color: colors.muted },
  });
