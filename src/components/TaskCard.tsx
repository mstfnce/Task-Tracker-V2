import { StyleSheet, Text, View } from 'react-native';

import { getPercent, type Task } from '../types/task';

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function TaskCard({ task }: { task: Task }) {
  const percent = getPercent(task);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        <Text style={styles.category}>{task.category}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.row}>
        <Text style={styles.info}>
          {task.current}/{task.target}
        </Text>
        <Text style={styles.info}>{formatDate(task.dueDate)}</Text>
        <Text style={styles.percent}>{percent}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, gap: 8, borderRadius: 12, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontSize: 18, fontWeight: 'bold', color: '#444444' },
  category: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
    overflow: 'hidden',
    color: '#FFFFFF',
    backgroundColor: '#7763B8',
  },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: '#DCDCDC' },
  fill: { height: '100%', backgroundColor: '#4CAF50' },
  info: { fontSize: 15, color: '#6B6B6B' },
  percent: { fontSize: 15, color: '#2E7D32' },
});
