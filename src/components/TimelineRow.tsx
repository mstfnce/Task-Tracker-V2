import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { daysBetween, getPercent, isBehind, isCompleted, type Task } from '../types/task';
import { dueText } from '../utils/due';
import { RoundAction } from './RoundAction';

export const TIMELINE_DAYS = 14;
const TICKS = Array.from({ length: TIMELINE_DAYS }, (_, i) => i);

type Props = { task: Task; today: string; onPress: () => void; onAct: () => void };

// Şeridin boyu kalan süre, dolgusu ilerleme; kırmızıysa temponun gerisinde.
export function TimelineRow({ task, today, onPress, onAct }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const behind = isBehind(task, today);
  const days = task.dueDate ? daysBetween(today, task.dueDate) : 0; // pistte yalnızca tarihliler
  const width = (Math.min(Math.max(days, 1), TIMELINE_DAYS) / TIMELINE_DAYS) * 100;

  return (
    <View style={styles.lane}>
      <View style={styles.top}>
        <Pressable style={styles.info} onPress={onPress} accessibilityRole="button">
          <Text style={styles.title} numberOfLines={1}>
            {task.title}
          </Text>
          <Text style={[styles.sub, behind && styles.late]}>
            {task.target > 0 ? `${task.current}/${task.target}, ` : ''}
            {isCompleted(task) || !task.dueDate ? t('completed') : dueText(task.dueDate, today, t)}
          </Text>
        </Pressable>
        <RoundAction task={task} onPress={onAct} />
      </View>
      <View style={styles.track}>
        {TICKS.map((i) => (
          <View key={i} style={[styles.tick, { left: `${(i / TIMELINE_DAYS) * 100}%` }]} />
        ))}
        <View style={[styles.span, behind && styles.spanLate, days > TIMELINE_DAYS && styles.more, { width: `${width}%` }]}>
          <View style={[styles.fill, behind && styles.fillLate, { width: `${getPercent(task)}%` }]} />
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    lane: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
    top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    info: { flex: 1, minHeight: 48, justifyContent: 'center' },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    sub: { fontSize: 13, color: colors.muted },
    late: { fontWeight: '600', color: colors.danger },
    // Sağdaki boşluk düğme sütunu kadar.
    track: { height: 14, marginTop: 8, marginRight: 60 },
    tick: { position: 'absolute', width: 1, height: 14, backgroundColor: colors.border },
    span: { height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: colors.lane },
    spanLate: { backgroundColor: colors.lanePast },
    // Bitişi pistin dışında: sağ uç açık bırakılır.
    more: { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
    fill: { height: '100%', backgroundColor: colors.strong },
    fillLate: { backgroundColor: colors.danger },
  });
