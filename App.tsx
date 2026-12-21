import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { DonutProgress } from './src/components/DonutProgress';
import { FilterTabs, type Filter } from './src/components/FilterTabs';
import { TaskCard } from './src/components/TaskCard';
import { sampleTasks } from './src/data/sampleTasks';
import { getOverallPercent, isCompleted } from './src/types/task';

export default function App() {
  const [filter, setFilter] = useState<Filter>('all');

  const visibleTasks = sampleTasks.filter((task) => {
    if (filter === 'active') return !isCompleted(task);
    if (filter === 'completed') return isCompleted(task);
    return true;
  });

  // Ekleme formu gelince bu uyarının yerini ekran geçişi alacak.
  const handleAdd = () => Alert.alert('Yakında', 'Görev ekleme ekranı henüz hazır değil.');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Overall Progress</Text>
            <DonutProgress percent={getOverallPercent(sampleTasks)} />
          </View>
          <Pressable
            style={styles.addButton}
            onPress={handleAdd}
            accessibilityRole="button"
            accessibilityLabel="Görev ekle"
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
          renderItem={({ item }) => <TaskCard task={item} />}
          ListEmptyComponent={<Text style={styles.empty}>Görev yok</Text>}
        />
      </SafeAreaView>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F0F0' },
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
