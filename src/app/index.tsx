import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';

import { DonutProgress } from '../components/DonutProgress';
import { SegmentedControl } from '../components/SegmentedControl';
import { TaskCard } from '../components/TaskCard';
import { UndoBar } from '../components/UndoBar';
import { useSettings, useThemedStyles } from '../context/SettingsContext';
import { addProgress, getLastDeletedTask, getTasks, purgeDeletedTasks, restoreTask } from '../db/tasks';
import type { Colors } from '../theme/colors';
import { getOverallPercent, isCompleted, SORTS, sortTasks, type Task } from '../types/task';

type Filter = 'all' | 'active' | 'completed';

const UNDO_MS = 6000;

// Ayarlar simgesindeki üç kaydırıcı
const KNOBS = [
  { x: 17, y: 6 },
  { x: 9, y: 13 },
  { x: 15, y: 20 },
];

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { colors, settings, setSetting, t } = useSettings();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [deleted, setDeleted] = useState<{ id: number; title: string } | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    try {
      setTasks(await getTasks(db));
      setDeleted(await getLastDeletedTask(db));
      setError(false);
    } catch (e) {
      console.error('Görevler okunamadı', e);
      setError(true);
    }
  }, [db]);

  // Diğer ekranlardan geri dönünce de çalışır, liste güncel kalır.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const deletedId = deleted?.id;
  useEffect(() => {
    if (deletedId === undefined) return;
    const timer = setTimeout(() => {
      setDeleted(null);
      purgeDeletedTasks(db).catch((e) => console.error('Silme tamamlanamadı', e));
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [db, deletedId]);

  const change = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      console.error('Değişiklik kaydedilemedi', e);
      Alert.alert(t('failed'));
    }
    await load();
  };

  const visibleTasks = sortTasks(
    (tasks ?? []).filter((task) => filter === 'all' || isCompleted(task) === (filter === 'completed')),
    settings.sort
  );
  const nextSort = SORTS[(SORTS.indexOf(settings.sort) + 1) % SORTS.length];
  const emptyText = error ? t('loadFailed') : tasks ? t('noTasks') : '';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={[styles.iconButton, styles.left]}
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
          accessibilityLabel={t('settings')}
        >
          <Svg width={26} height={26} viewBox="0 0 26 26">
            {KNOBS.map(({ x, y }) => (
              <Fragment key={y}>
                <Line x1={3} y1={y} x2={23} y2={y} stroke={colors.muted} strokeWidth={2} strokeLinecap="round" />
                <Circle cx={x} cy={y} r={3} fill={colors.background} stroke={colors.muted} strokeWidth={2} />
              </Fragment>
            ))}
          </Svg>
        </Pressable>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('overallProgress')}</Text>
          <DonutProgress percent={getOverallPercent(tasks ?? [])} />
        </View>
        <Pressable
          style={[styles.iconButton, styles.right]}
          onPress={() => router.push('/task/new')}
          accessibilityRole="button"
          accessibilityLabel={t('addTask')}
        >
          <Text style={styles.addIcon}>+</Text>
        </Pressable>
      </View>

      <View style={styles.filters}>
        <SegmentedControl<Filter>
          options={[
            { key: 'all', label: t('all') },
            { key: 'active', label: t('active') },
            { key: 'completed', label: t('completed') },
          ]}
          value={filter}
          onChange={setFilter}
        />
        <Pressable
          style={styles.sort}
          onPress={() => setSetting('sort', nextSort)}
          accessibilityRole="button"
        >
          <Text style={styles.sortText}>
            {t('sortBy')}: {t(`sort_${settings.sort}`)}
          </Text>
        </Pressable>
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={visibleTasks}
        keyExtractor={(task) => String(task.id)}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => router.push({ pathname: '/task/[id]', params: { id: item.id } })}
            onIncrement={() => change(() => addProgress(db, item.id, 1))}
          />
        )}
        ListEmptyComponent={emptyText ? <Text style={styles.empty}>{emptyText}</Text> : undefined}
      />
      {deleted && (
        <UndoBar title={deleted.title} onUndo={() => change(() => restoreTask(db, deleted.id))} />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { flex: 1 },
    header: { alignItems: 'center', paddingTop: 16 },
    card: {
      width: 206,
      padding: 16,
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 4,
    },
    cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: colors.text },
    iconButton: {
      position: 'absolute',
      top: 16,
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    left: { left: 16 },
    right: { right: 16 },
    addIcon: { fontSize: 36, lineHeight: 40, fontWeight: 'bold', color: colors.ring },
    filters: { marginTop: 20, marginHorizontal: 16 },
    sort: { minHeight: 44, alignSelf: 'flex-end', justifyContent: 'center', paddingHorizontal: 4 },
    sortText: { fontSize: 14, color: colors.muted },
    list: { flex: 1, marginHorizontal: 16, marginBottom: 16, borderRadius: 16, backgroundColor: colors.panel },
    listContent: { padding: 8, gap: 8 },
    empty: { padding: 24, textAlign: 'center', color: colors.muted },
  });
