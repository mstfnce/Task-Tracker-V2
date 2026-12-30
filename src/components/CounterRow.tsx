import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { daysThisWeek, type Task } from '../types/task';
import { WeekDots } from './WeekDots';

type Props = { task: Task; today: string; onPress: () => void; onAct: () => void };

export function CounterRow({ task, today, onPress, onAct }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const finished = !task.multiple && task.today > 0; // günde bir sayılan, bugün sayıldı

  const weekDone = daysThisWeek(task.week, today);

  return (
    <View style={styles.row}>
      <Pressable style={styles.info} onPress={onPress} accessibilityRole="button">
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        <WeekDots week={task.week} today={today} />
        {task.weeklyTarget > 0 && (
          <Text style={[styles.sub, weekDone >= task.weeklyTarget && styles.reached]}>
            {t('weekProgress').replace('{done}', String(weekDone)).replace('{target}', String(task.weeklyTarget))}
            {weekDone >= task.weeklyTarget ? ' ✓' : ''}
          </Text>
        )}
        <Text style={styles.sub}>
          {task.multiple
            ? `${t('todayCount').replace('{n}', String(task.today))}, ${t('totalCount').replace('{n}', String(task.current))}`
            : t('totalDays').replace('{n}', String(task.activeDays))}
        </Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [styles.button, finished && styles.finished, pressed && styles.pressed]}
        onPress={onAct}
        disabled={finished}
        accessibilityRole="button"
        accessibilityState={{ disabled: finished }}
        accessibilityLabel={`${task.title}: ${t(finished ? 'doneToday' : task.multiple ? 'tapAdd' : 'didToday')}`}
      >
        <Text style={[styles.buttonText, finished && styles.finishedText]}>
          {finished ? `✓ ${t('doneToday')}` : task.multiple ? '+1' : t('didToday')}
        </Text>
      </Pressable>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
    },
    info: { flex: 1, minHeight: 48, justifyContent: 'center' },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    sub: { fontSize: 13, color: colors.muted },
    reached: { fontWeight: 'bold', color: colors.success },
    button: {
      minWidth: 48,
      height: 48,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 24,
      backgroundColor: colors.accent,
    },
    finished: { backgroundColor: colors.soft },
    pressed: { transform: [{ scale: 0.95 }] },
    buttonText: { fontSize: 15, fontWeight: 'bold', color: colors.onAccent },
    finishedText: { color: colors.success },
  });
