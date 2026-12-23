import { useFocusEffect } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useState, type ReactElement } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

type Props<T> = {
  title: string;
  summary?: (items: T[]) => Promise<string> | string;
  empty: string;
  load: (db: SQLiteDatabase) => Promise<T[]>;
  keyOf: (item: T) => string;
  renderItem: (item: T) => ReactElement;
};

// Geçmiş ve Notlar sekmeleri aynı iskeleti kullanır.
export function ScreenList<T>({ title, summary, empty, load, keyOf, renderItem }: Props<T>) {
  const db = useSQLiteContext();
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const [items, setItems] = useState<T[] | null>(null);
  const [subtitle, setSubtitle] = useState('');
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const run = async () => {
        const next = await load(db);
        setItems(next);
        setSubtitle(summary ? await summary(next) : '');
        setError(false);
      };
      run().catch((e) => {
        console.error('Liste okunamadı', e);
        setError(true);
      });
    }, [db, load, summary])
  );

  return (
    <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
      <Text style={styles.heading} accessibilityRole="header">
        {title}
      </Text>
      {subtitle !== '' && <Text style={styles.summary}>{subtitle}</Text>}
      <FlatList
        contentContainerStyle={styles.content}
        data={items ?? []}
        keyExtractor={keyOf}
        renderItem={({ item }) => renderItem(item)}
        ListEmptyComponent={
          items || error ? <Text style={styles.empty}>{error ? t('loadFailed') : empty}</Text> : undefined
        }
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    heading: { paddingHorizontal: 20, paddingTop: 20, fontSize: 30, fontWeight: '800', color: colors.text },
    summary: { paddingHorizontal: 20, fontSize: 15, color: colors.muted },
    content: { paddingHorizontal: 20, paddingVertical: 12 },
    empty: { paddingVertical: 24, color: colors.muted },
  });
