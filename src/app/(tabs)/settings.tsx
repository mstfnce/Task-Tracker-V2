import Constants from 'expo-constants';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListManager } from '../../components/ListManager';
import { SegmentedControl } from '../../components/SegmentedControl';
import { LANGUAGES, THEMES, useSettings, useThemedStyles } from '../../context/SettingsContext';
import { ACCENTS, swatchColor, type Colors } from '../../theme/colors';

export default function SettingsScreen() {
  const styles = useThemedStyles(createStyles);
  const { settings, setSetting, t } = useSettings();
  const languageLabels = { system: t('system'), tr: 'Türkçe', en: 'English' };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading} accessibilityRole="header">
          {t('settings')}
        </Text>
        <Text style={styles.section}>{t('theme')}</Text>
        <SegmentedControl
          options={THEMES.map((key) => ({ key, label: t(key) }))}
          value={settings.theme}
          onChange={(value) => setSetting('theme', value)}
        />
        <Text style={styles.section}>{t('color')}</Text>
        <View style={styles.swatches}>
          {ACCENTS.map((accent) => {
            const selected = accent === settings.accent;
            return (
              <Pressable
                key={accent}
                style={[styles.swatch, selected && styles.swatchSelected]}
                onPress={() => setSetting('accent', accent)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <View style={[styles.dot, { backgroundColor: swatchColor(accent) }]} />
                <Text style={styles.swatchText}>{t(accent)}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.section}>{t('language')}</Text>
        <SegmentedControl
          options={LANGUAGES.map((key) => ({ key, label: languageLabels[key] }))}
          value={settings.language}
          onChange={(value) => setSetting('language', value)}
        />
        <Text style={styles.section}>{t('lists')}</Text>
        <ListManager />
        <Text style={styles.version}>
          {t('version')} {Constants.expoConfig?.version}
        </Text>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
    heading: { marginTop: 8, fontSize: 30, fontWeight: 'bold', color: colors.text },
    swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    swatch: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 48,
      paddingLeft: 10,
      paddingRight: 14,
      borderRadius: 24,
      borderWidth: 2,
      borderColor: 'transparent',
      backgroundColor: colors.soft,
    },
    swatchSelected: { borderColor: colors.text },
    dot: { width: 24, height: 24, borderRadius: 12 },
    swatchText: { fontSize: 14, fontWeight: '600', color: colors.text },
    version: { marginTop: 32, textAlign: 'center', fontSize: 13, color: colors.muted },
    section: { marginTop: 24, marginBottom: 8, fontSize: 14, color: colors.muted },
  });
