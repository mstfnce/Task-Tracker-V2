import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskForm } from '../../../components/TaskForm';
import { getTask, updateTask } from '../../../db/tasks';
import type { Task } from '../../../types/task';

export default function EditTaskScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  // undefined: yükleniyor, null: bulunamadı
  const [task, setTask] = useState<Task | null | undefined>(undefined);

  useEffect(() => {
    getTask(db, taskId)
      .then(setTask)
      .catch((e) => {
        console.error('Görev okunamadı', e);
        setTask(null);
      });
  }, [db, taskId]);

  if (task === undefined) return null;

  if (task === null) {
    return (
      <SafeAreaView style={styles.notFound}>
        <Text>Task not found</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={12}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <TaskForm
      heading="Edit Task"
      initial={task}
      onCancel={() => router.back()}
      onSave={async (values) => {
        await updateTask(db, taskId, values);
        router.back();
      }}
    />
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  back: { fontSize: 18, color: '#CC2F2F' },
});
