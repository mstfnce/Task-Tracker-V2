import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DonutProgress } from '../components/DonutProgress';
import { FilterTabs, type Filter } from '../components/FilterTabs';
import { TaskCard } from '../components/TaskCard';
import { getTasks } from '../db/tasks';
import { getOverallPercent, isCompleted, type Task } from '../types/task';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  // Formdan geri dönünce de çalışır, liste güncel kalır.
  useFocusEffect(
    useCallback(() => {
      getTasks(db)
        .then((rows) => {
          setTasks(rows);
          setError(false);
        })
        .catch((e) => {
          console.error('Görevler okunamadı', e);
          setError(true);
        });
    }, [db])
  );

  const visibleTasks = (tasks ?? []).filter((task) => {
    if (filter === 'active') return !isCompleted(task);
    if (filter === 'completed') return isCompleted(task);
    return true;
  });

  const emptyText = error ? 'Could not load tasks' : tasks ? 'No tasks' : '';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Progress</Text>
          <DonutProgress percent={getOverallPercent(tasks ?? [])} />
        </View>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/task/new')}
          accessibilityRole="button"
          accessibilityLabel="Add task"
        >
          <Text style={styles.addIcon}>+</Text>
        </Pressable>
      </View>
      <FilterTabs value={filter} onChange={setFilter} />
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={visibleTasks}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => router.push({ pathname: '/task/[id]/edit', params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={emptyText ? <Text style={styles.empty}>{emptyText}</Text> : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingTop: 16 },
  card: {
    width: 206,
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    elevation: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  addButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIcon: { fontSize: 36, lineHeight: 40, fontWeight: 'bold', color: '#FD1F1F' },
  list: { flex: 1, margin: 16, borderRadius: 16, backgroundColor: '#DCDCDC' },
  listContent: { padding: 8, gap: 8 },
  empty: { padding: 24, textAlign: 'center', color: '#555555' },
});
