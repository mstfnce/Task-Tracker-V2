import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Dial } from '../../components/Dial';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TaskRow } from '../../components/TaskRow';
import { TimelineRow, TIMELINE_DAYS } from '../../components/TimelineRow';
import { UndoBar } from '../../components/UndoBar';
import { useSettings, useThemedStyles } from '../../context/SettingsContext';
import {
  addProgress,
  getLastDeletedTask,
  getTasks,
  purgeDeletedTasks,
  restoreTask,
  setStepDone,
} from '../../db/tasks';
import type { Colors } from '../../theme/colors';
import { byDueDate, daysBetween, getPercent, isCompleted, type Task } from '../../types/task';
import { parseIsoDate, toIsoDate } from '../../utils/date';
import { dueText } from '../../utils/due';

type HomeView = 'plan' | 'timeline';
type Tap = { taskId: number; stepId: number | null };

const UNDO_MS = 6000;
const WEEK = [0, 1, 2, 3, 4, 5, 6];

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);
  const { colors, isDark, language, t } = useSettings();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [deleted, setDeleted] = useState<{ id: number; title: string } | null>(null);
  const [error, setError] = useState(false);
  const [view, setView] = useState<HomeView>('plan');
  const [day, setDay] = useState(0);
  const [focusId, setFocusId] = useState<number | null>(null);
  const [taps, setTaps] = useState<Tap[]>([]);
  const [showDone, setShowDone] = useState(false);
  const busy = useRef(false); // kayıt bitmeden gelen ikinci dokunuş eski veriyle işlem yapmasın
  const scroll = useRef<ScrollViewInstance>(null);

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

  useFocusEffect(
    useCallback(() => {
      load();
      // Başka ekranda veri değişebilir; eski dokunuşlar geri alınmaz.
      return () => setTaps([]);
    }, [load])
  );

  // Üst kart durum çubuğunun altına uzanır; koyu renkli kartta simgeler beyaz olmalı.
  const lightIcons = isDark || colors.heroText === '#FFFFFF';
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(lightIcons ? 'light' : 'dark');
      return () => setStatusBarStyle(isDark ? 'light' : 'dark');
    }, [lightIcons, isDark])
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
    if (busy.current) return;
    busy.current = true;
    try {
      await action();
    } catch (e) {
      console.error('Değişiklik kaydedilemedi', e);
      Alert.alert(t('failed'));
    }
    await load();
    busy.current = false;
  };

  const act = (task: Task) =>
    change(async () => {
      const stepId = task.kind === 'steps' ? task.nextStepId : null;
      if (stepId !== null) await setStepDone(db, stepId, true);
      else await addProgress(db, task.id, 1);
      setTaps((prev) => [...prev, { taskId: task.id, stepId }]);
    });

  const undoTap = () => {
    const last = taps[taps.length - 1];
    if (!last) return;
    change(async () => {
      if (last.stepId !== null) await setStepDone(db, last.stepId, false);
      else await addProgress(db, last.taskId, -1);
      setTaps((prev) => prev.slice(0, -1));
      setFocusId(last.taskId);
    });
  };

  const today = toIsoDate(new Date());
  const open = (tasks ?? []).filter((task) => !isCompleted(task)).sort(byDueDate);
  const done = (tasks ?? []).filter(isCompleted).sort(byDueDate);
  const hero = open.find((task) => task.id === focusId) ?? open[0];
  // Üstteki görev bugünün listesinde tekrar gösterilmez.
  const planned = open.filter((task) =>
    day === 0 ? task.id !== hero?.id : daysBetween(today, task.dueDate) >= day
  );
  const emptyText = error ? t('loadFailed') : tasks && tasks.length === 0 ? t('noTasks') : '';

  const openTask = (id: number) => router.push({ pathname: '/task/[id]', params: { id } });
  const select = (task: Task) => {
    if (isCompleted(task)) return openTask(task.id);
    setFocusId(task.id);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const dayDate = (offset: number) => {
    const date = parseIsoDate(today);
    date.setDate(date.getDate() + offset);
    return date;
  };
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';

  return (
    <View style={styles.flex}>
      <ScrollView ref={scroll} style={styles.flex}>
        <View style={[styles.hero, { paddingTop: insets.top + 24 }]}>
          {hero ? (
            <>
              <Pressable onPress={() => openTask(hero.id)} accessibilityRole="button">
                <Text style={styles.heroTitle} accessibilityRole="header" numberOfLines={3}>
                  {hero.title}
                </Text>
              </Pressable>
              <Text style={styles.heroWhen}>{dueText(hero.dueDate, today, t)}</Text>
              <View style={styles.dial}>
                <Dial
                  percent={getPercent(hero)}
                  value={`${hero.current}/${hero.target}`}
                  hint={t(hero.kind === 'steps' ? 'tapStep' : 'tapAdd')}
                  label={`${hero.title}, ${hero.current}/${hero.target}`}
                  onPress={() => act(hero)}
                />
              </View>
              {hero.nextStep !== null && hero.kind === 'steps' && <Text style={styles.step}>{hero.nextStep}</Text>}
              <Pressable style={styles.link} onPress={() => openTask(hero.id)} accessibilityRole="button">
                <Text style={styles.linkText}>{t('openDetails')}</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.heroTitle}>{done.length > 0 ? t('allDone') : emptyText}</Text>
          )}
          {taps.length > 0 && (
            <Pressable style={styles.link} onPress={undoTap} accessibilityRole="button">
              <Text style={styles.linkText}>{t('undoTap')}</Text>
            </Pressable>
          )}
        </View>

        {view === 'plan' && (
          <View style={styles.week}>
            {WEEK.map((offset) => {
              const date = dayDate(offset);
              const selected = offset === day;
              const due = open.some((task) => daysBetween(today, task.dueDate) === offset);
              return (
                <Pressable
                  key={offset}
                  style={[styles.day, selected && styles.daySelected]}
                  onPress={() => setDay(offset)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={date.toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
                >
                  <Text style={[styles.weekday, selected && styles.dayTextSelected]} numberOfLines={1}>
                    {date.toLocaleDateString(locale, { weekday: 'short' })}
                  </Text>
                  <Text style={[styles.dayNumber, selected && styles.dayTextSelected]}>{date.getDate()}</Text>
                  <View style={[styles.dot, due && styles.dotDue]} />
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.switch}>
          <SegmentedControl<HomeView>
            options={[
              { key: 'plan', label: t('dayPlan') },
              { key: 'timeline', label: t('timeline') },
            ]}
            value={view}
            onChange={setView}
          />
        </View>

        <View style={styles.list}>
          {view === 'plan' ? (
            <>
              {planned.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  today={today}
                  offset={day}
                  onPress={() => select(task)}
                  onAct={() => act(task)}
                />
              ))}
              {tasks && planned.length === 0 && day > 0 && <Text style={styles.empty}>{t('nothingPlanned')}</Text>}
            </>
          ) : (
            <>
              <View style={styles.ruler}>
                <Text style={styles.rulerText}>{t('today')}</Text>
                <Text style={styles.rulerText}>+{TIMELINE_DAYS / 2}</Text>
                <Text style={styles.rulerText}>{t('days14')}</Text>
              </View>
              {open.map((task) => (
                <TimelineRow
                  key={task.id}
                  task={task}
                  today={today}
                  onPress={() => select(task)}
                  onAct={() => act(task)}
                />
              ))}
            </>
          )}

          {done.length > 0 && (view === 'timeline' || day === 0) && (
            <>
              <Pressable
                style={styles.doneToggle}
                onPress={() => setShowDone((value) => !value)}
                accessibilityRole="button"
                accessibilityState={{ expanded: showDone }}
              >
                <Text style={styles.doneText}>
                  {t('completed')} ({done.length}) {showDone ? '−' : '+'}
                </Text>
              </Pressable>
              {showDone &&
                done.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    offset={0}
                    onPress={() => openTask(task.id)}
                    onAct={() => openTask(task.id)}
                  />
                ))}
            </>
          )}
        </View>
      </ScrollView>
      {deleted && <UndoBar title={deleted.title} onUndo={() => change(() => restoreTask(db, deleted.id))} />}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    hero: {
      alignItems: 'center',
      paddingHorizontal: 22,
      paddingBottom: 16,
      borderBottomLeftRadius: 34,
      borderBottomRightRadius: 34,
      backgroundColor: colors.hero,
    },
    heroTitle: { fontSize: 28, lineHeight: 33, fontWeight: '800', textAlign: 'center', color: colors.heroText },
    heroWhen: { marginTop: 4, fontSize: 15, fontWeight: '500', color: colors.heroAccent },
    dial: { marginTop: 16 },
    step: { marginTop: 12, fontSize: 16, fontWeight: 'bold', textAlign: 'center', color: colors.heroText },
    link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
    linkText: { fontSize: 15, fontWeight: '600', textDecorationLine: 'underline', color: colors.heroText },
    week: { flexDirection: 'row', gap: 5, paddingHorizontal: 14, paddingTop: 16 },
    day: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 16, backgroundColor: colors.soft },
    daySelected: { backgroundColor: colors.strong },
    weekday: { fontSize: 12, color: colors.muted },
    dayNumber: { fontSize: 20, fontWeight: '800', color: colors.text },
    dayTextSelected: { color: colors.onStrong },
    dot: { width: 6, height: 6, borderRadius: 3, marginTop: 3 },
    dotDue: { backgroundColor: colors.danger },
    switch: { margin: 14 },
    list: { paddingHorizontal: 16, paddingBottom: 16 },
    ruler: { flexDirection: 'row', justifyContent: 'space-between', paddingRight: 60 },
    rulerText: { fontSize: 13, fontWeight: '600', color: colors.muted },
    doneToggle: { minHeight: 48, justifyContent: 'center' },
    doneText: { fontSize: 15, fontWeight: '600', color: colors.muted },
    empty: { padding: 24, textAlign: 'center', color: colors.muted },
  });
