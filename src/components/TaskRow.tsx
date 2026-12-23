import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { dailyShare, isCompleted, isOverdue, type Task } from '../types/task';
import { dueText } from '../utils/due';
import { RoundAction } from './RoundAction';

type Props = {
  task: Task;
  today: string;
  offset: number; // 0: bugün
  onPress: () => void;
  onAct: () => void;
};

export function TaskRow({ task, today, offset, onPress, onAct }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const done = isCompleted(task);
  const overdue = isOverdue(task, today);

  const todo = task.kind === 'todo';
  const details = [
    todo && task.target > 0 ? t('subSteps').replace('{done}', String(task.current)).replace('{total}', String(task.target)) : '',
    !todo && !done && task.dueDate
      ? t('paceHint').replace('{n}', String(dailyShare(task, today, offset)))
      : '',
    done ? t('completed') : task.dueDate ? dueText(task.dueDate, today, t) : t('noDate'),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={styles.row}>
      {todo && (
        <Pressable
          style={styles.checkArea}
          onPress={onAct}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={task.nextStep !== null && !done ? `${t('stepDoneLabel')}: ${task.nextStep}` : task.title}
        >
          <View style={[styles.check, done && styles.checked]}>{done && <Text style={styles.tick}>✓</Text>}</View>
        </Pressable>
      )}
      <Pressable style={styles.info} onPress={onPress} accessibilityRole="button">
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        {!done && todo && task.nextStep !== null && (
          <Text style={styles.next} numberOfLines={2}>
            {task.nextStep}
          </Text>
        )}
        {!todo && (
          <Text style={styles.share}>
            {task.current}
            <Text style={styles.unit}>/{task.target}</Text>
          </Text>
        )}
        {!todo && !done && (
          <Text style={styles.sub}>
            {t('goalActivity').replace('{today}', String(task.today)).replace('{days}', String(task.activeDays))}
          </Text>
        )}
        <Text style={[styles.sub, overdue && styles.late]}>{details}</Text>
      </Pressable>
      {!todo && offset === 0 && <RoundAction task={task} onPress={onAct} />}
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
    checkArea: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
    check: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.muted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checked: { borderColor: colors.accent, backgroundColor: colors.accent },
    tick: { fontSize: 15, lineHeight: 19, fontWeight: 'bold', color: colors.onAccent },
    info: { flex: 1, minHeight: 48, justifyContent: 'center' },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    next: { fontSize: 15, fontWeight: '600', color: colors.text },
    share: { fontSize: 30, fontWeight: '800', color: colors.text },
    unit: { fontSize: 18, fontWeight: '600', color: colors.muted },
    sub: { fontSize: 13, color: colors.muted },
    late: { fontWeight: '600', color: colors.danger },
  });
