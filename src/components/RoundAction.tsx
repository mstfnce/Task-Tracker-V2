import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings } from '../context/SettingsContext';
import { isCompleted, type Task } from '../types/task';

// Satırların sağ sütunu: her satırda aynı genişlik, biten görevde tik.
export function RoundAction({ task, onPress }: { task: Task; onPress: () => void }) {
  const { colors, t } = useSettings();
  if (isCompleted(task)) {
    return (
      <View style={styles.round} accessible accessibilityRole="image" accessibilityLabel={t('completed')}>
        <Text style={[styles.done, { color: colors.success }]}>✓</Text>
      </View>
    );
  }
  const isTodo = task.kind === 'todo';
  return (
    <Pressable
      style={({ pressed }) => [styles.round, { backgroundColor: colors.accent }, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        !isTodo
          ? `${task.title} +1`
          : task.nextStep !== null
            ? `${t('stepDoneLabel')}: ${task.nextStep}`
            : `${task.title}: ${t('markDone')}`
      }
    >
      <Text style={[styles.text, { color: colors.onAccent }]}>{isTodo ? '✓' : '+1'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.92 }] },
  text: { fontSize: 16, fontWeight: 'bold' },
  done: { fontSize: 22, fontWeight: 'bold' },
});
