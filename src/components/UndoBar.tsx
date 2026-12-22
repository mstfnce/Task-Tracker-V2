import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings } from '../context/SettingsContext';

export function UndoBar({ title, onUndo }: { title: string; onUndo: () => void }) {
  const { colors, t } = useSettings();
  return (
    <View style={[styles.bar, { backgroundColor: colors.text }]} accessibilityLiveRegion="polite">
      <Text style={[styles.text, { color: colors.background }]} numberOfLines={1}>
        {title} {t('deleted')}
      </Text>
      <Pressable style={styles.button} onPress={onUndo} accessibilityRole="button">
        <Text style={[styles.buttonText, { color: colors.background }]}>{t('undo')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 16,
    marginVertical: 8,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
  },
  text: { flex: 1, fontSize: 15 },
  button: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: 'bold' },
});
