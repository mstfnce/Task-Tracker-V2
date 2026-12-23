import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ScreenList } from '../../components/ScreenList';
import { useSettings, useThemedStyles } from '../../context/SettingsContext';
import { getAllNotes } from '../../db/tasks';
import type { Colors } from '../../theme/colors';
import { formatTimestamp } from '../../utils/date';

export default function NotesScreen() {
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { language, t } = useSettings();

  return (
    <ScreenList<Awaited<ReturnType<typeof getAllNotes>>[number]>
      title={t('notes')}
      empty={t('noNotes')}
      load={getAllNotes}
      keyOf={(note) => String(note.id)}
      renderItem={(note) => (
        <Pressable
          style={styles.row}
          onPress={() => router.push({ pathname: '/task/[id]', params: { id: note.taskId } })}
          accessibilityRole="button"
        >
          <Text style={styles.text}>{note.text}</Text>
          <Text style={styles.meta}>
            {note.title}, {formatTimestamp(note.createdAt, language)}
          </Text>
        </Pressable>
      )}
    />
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { paddingVertical: 12, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.border },
    text: { fontSize: 16, color: colors.text },
    meta: { fontSize: 13, color: colors.muted },
  });
