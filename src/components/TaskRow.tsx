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

  return (
    <View style={styles.row}>
      <Pressable style={styles.info} onPress={onPress} accessibilityRole="button">
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        {!done &&
          (task.kind === 'steps' ? (
            <Text style={styles.next} numberOfLines={2}>
              {task.nextStep}
            </Text>
          ) : (
            <Text style={styles.share}>
              {dailyShare(task, today, offset)} <Text style={styles.unit}>{t('perDay')}</Text>
            </Text>
          ))}
        <Text style={[styles.sub, overdue && styles.late]}>
          {done
            ? t('completed')
            : `${task.kind === 'count' ? `${task.target - task.current} ${t('left')}, ` : ''}${dueText(task.dueDate, today, t)}`}
        </Text>
      </Pressable>
      {offset === 0 && <RoundAction task={task} onPress={onAct} />}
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
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    info: { flex: 1, minHeight: 48, justifyContent: 'center' },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    next: { fontSize: 17, fontWeight: 'bold', color: colors.text },
    share: { fontSize: 30, fontWeight: '800', color: colors.text },
    unit: { fontSize: 14, fontWeight: '600' },
    sub: { fontSize: 13, color: colors.muted },
    late: { fontWeight: '600', color: colors.danger },
  });
