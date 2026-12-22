import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings } from '../context/SettingsContext';

export function UndoBar({ title, onUndo }: { title: string; onUndo: () => void }) {
  const { t } = useSettings();
  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <Text style={styles.text} numberOfLines={1}>
        {title} {t('deleted')}
      </Text>
      <Pressable style={styles.button} onPress={onUndo} accessibilityRole="button">
        <Text style={styles.buttonText}>{t('undo')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingLeft: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#333333',
  },
  text: { flex: 1, fontSize: 15, color: '#FFFFFF' },
  button: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center' },
  buttonText: { fontSize: 15, fontWeight: 'bold', color: '#FFFFFF' },
});
