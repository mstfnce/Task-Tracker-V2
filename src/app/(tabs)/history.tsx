import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenList } from '../../components/ScreenList';
import { useSettings, useThemedStyles } from '../../context/SettingsContext';
import { getActivity, getTasks, type Activity } from '../../db/tasks';
import type { Colors } from '../../theme/colors';
import { getOverallPercent } from '../../types/task';
import { formatTimestamp } from '../../utils/date';

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { language, t } = useSettings();

  const summary = useCallback(
    async () => `${t('overallProgress')}: %${getOverallPercent(await getTasks(db))}`,
    [db, t]
  );

  return (
    <ScreenList<Activity>
      title={t('historyTab')}
      summary={summary}
      empty={t('noHistory')}
      load={getActivity}
      keyOf={(item) => item.key}
      renderItem={(item) => (
        <Pressable
          style={styles.row}
          onPress={() => router.push({ pathname: '/task/[id]', params: { id: item.taskId } })}
          accessibilityRole="button"
        >
          <View style={styles.body}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.date}>{formatTimestamp(item.createdAt, language)}</Text>
          </View>
          <Text style={styles.value} numberOfLines={2}>
            {item.amount === null ? `✓ ${item.step ?? ''}` : item.amount > 0 ? `+${item.amount}` : `−${-item.amount}`}
          </Text>
        </Pressable>
      )}
    />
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
    body: { flex: 1 },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    date: { fontSize: 13, color: colors.muted },
    value: { maxWidth: '45%', fontSize: 16, fontWeight: 'bold', textAlign: 'right', color: colors.text },
  });
