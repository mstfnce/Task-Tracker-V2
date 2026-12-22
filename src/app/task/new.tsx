import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { TaskForm } from '../../components/TaskForm';
import { insertTask } from '../../db/tasks';

export default function NewTaskScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  return (
    <TaskForm
      heading="New Task"
      onCancel={() => router.back()}
      onSave={async (values) => {
        await insertTask(db, values);
        router.back();
      }}
    />
  );
}
