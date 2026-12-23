import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { TaskForm } from '../../../components/TaskForm';
import { TaskNotFound } from '../../../components/TaskNotFound';
import { getSteps, getTask, updateTask } from '../../../db/tasks';
import type { TaskInput } from '../../../types/task';

export default function EditTaskScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  // undefined: yükleniyor, null: bulunamadı
  const [initial, setInitial] = useState<TaskInput | null | undefined>(undefined);

  useEffect(() => {
    const load = async () => {
      const task = await getTask(db, taskId);
      setInitial(task && { ...task, steps: await getSteps(db, taskId) });
    };
    load().catch((e) => {
      console.error('Görev okunamadı', e);
      setInitial(null);
    });
  }, [db, taskId]);

  if (initial === undefined) return null;
  if (initial === null) return <TaskNotFound />;

  return (
    <TaskForm
      initial={initial}
      onCancel={() => router.back()}
      onSave={async (values) => {
        await updateTask(db, taskId, values);
        router.back();
      }}
    />
  );
}
