import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import { categoryColors, doneFill, onColor, type Colors } from '../theme/colors';
import { getPercent, isCompleted, isOverdue, type Task } from '../types/task';
import { formatDate, toIsoDate } from '../utils/date';
import { ProgressBar } from './ProgressBar';

type Props = { task: Task; onPress: () => void; onIncrement: () => void };

export function TaskCard({ task, onPress, onIncrement }: Props) {
  const styles = useThemedStyles(createStyles);
  const { language, t } = useSettings();
  const percent = getPercent(task);
  const completed = isCompleted(task);
  const overdue = isOverdue(task, toIsoDate(new Date()));

  return (
    <View style={styles.card}>
      <Pressable style={styles.body} onPress={onPress} accessibilityRole="button">
        <View style={styles.row}>
          <Text style={styles.title} numberOfLines={1}>
            {task.title}
          </Text>
          <Text style={[styles.category, { backgroundColor: categoryColors[task.category] }]}>{t(task.category)}</Text>
        </View>
        <ProgressBar percent={percent} />
        <View style={styles.row}>
          <Text style={styles.info}>
            {task.current}/{task.target}
          </Text>
          <Text style={[styles.info, overdue && styles.overdue]}>
            {overdue ? `${t('overdue')} · ` : ''}
            {formatDate(task.dueDate, language)}
          </Text>
          <Text style={[styles.percent, completed && styles.percentDone]}>{percent}%</Text>
        </View>
      </Pressable>
      {completed ? (
        <View style={[styles.side, styles.done]} accessible accessibilityRole="image" accessibilityLabel={t('completed')}>
          <Text style={styles.doneText}>✓</Text>
        </View>
      ) : task.kind === 'count' ? (
        <Pressable
          style={styles.side}
          onPress={onIncrement}
          accessibilityRole="button"
          accessibilityLabel={`${task.title} +1`}
        >
          <Text style={styles.incrementText}>+1</Text>
        </Pressable>
      ) : (
        // Adımlar detayda işaretlenir; kartın kendisi de aynı yere gider.
        <Pressable style={[styles.side, styles.open]} onPress={onPress} accessible={false}>
          <Text style={styles.openText}>›</Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    body: { flex: 1, padding: 12, gap: 8 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    title: { flex: 1, fontSize: 18, fontWeight: 'bold', color: colors.text },
    category: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 9,
      overflow: 'hidden',
      color: onColor,
    },
    info: { fontSize: 14, color: colors.muted },
    overdue: { fontWeight: 'bold', color: colors.danger },
    percent: { fontSize: 14, color: colors.text },
    percentDone: { fontWeight: 'bold', color: colors.success },
    // Sağ sütun her kartta aynı genişlikte: tik, +1 veya detay oku.
    side: {
      width: 48,
      height: 48,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 24,
      backgroundColor: colors.chip,
    },
    incrementText: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    done: { backgroundColor: doneFill },
    doneText: { fontSize: 22, fontWeight: 'bold', color: onColor },
    open: { backgroundColor: 'transparent' },
    openText: { fontSize: 28, color: colors.muted },
  });
