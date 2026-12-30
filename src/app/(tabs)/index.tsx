import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryFilter } from '../../components/CategoryFilter';
import { CounterRow } from '../../components/CounterRow';
import { Dial } from '../../components/Dial';
import { ExpandableRow } from '../../components/ExpandableRow';
import { SectionHeader } from '../../components/SectionHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TaskRow } from '../../components/TaskRow';
import { TimelineRow } from '../../components/TimelineRow';
import { UndoBar } from '../../components/UndoBar';
import { useFadeIn } from '../../components/useFadeIn';
import { useSettings, useThemedStyles } from '../../context/SettingsContext';
import { getLists } from '../../db/lists';
import {
  addProgress,
  getLastDeletedTask,
  getTasks,
  purgeDeletedTasks,
  restoreTask,
  setPinned,
  setStepDone,
  setTaskDone,
} from '../../db/tasks';
import type { Colors } from '../../theme/colors';
import {
  byDueDate,
  byPinned,
  daysBetween,
  getPercent,
  isCompleted,
  type Task,
} from '../../types/task';
import { parseIsoDate, toIsoDate } from '../../utils/date';
import { dueText } from '../../utils/due';
import { vibrate } from '../../utils/haptics';

type HomeView = 'plan' | 'timeline';
type Tap = { taskId: number; stepId: number | null; type: 'step' | 'done' | 'amount' };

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
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [lists, setLists] = useState<string[]>([]);
  const busy = useRef(false); // kayıt bitmeden gelen ikinci dokunuş eski veriyle işlem yapmasın

  const load = useCallback(async () => {
    try {
      setTasks(await getTasks(db));
      setLists(await getLists(db));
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
      const stepId = task.kind === 'todo' ? task.nextStepId : null;
      const type = stepId !== null ? 'step' : task.kind === 'todo' ? 'done' : 'amount';
      if (stepId !== null) await setStepDone(db, stepId, true);
      else if (type === 'done') await setTaskDone(db, task.id, true);
      else await addProgress(db, task.id, 1);
      vibrate();
      setTaps((prev) => [...prev, { taskId: task.id, stepId, type }]);
    });

  const undoTap = () => {
    const last = taps[taps.length - 1];
    if (!last) return;
    change(async () => {
      if (last.stepId !== null) await setStepDone(db, last.stepId, false);
      else if (last.type === 'done') await setTaskDone(db, last.taskId, false);
      else await addProgress(db, last.taskId, -1);
      vibrate();
      setTaps((prev) => prev.slice(0, -1));
      setFocusId(last.taskId);
    });
  };

  const today = toIsoDate(new Date());
  // Listede görev kalmadıysa filtre kendiliğinden kalkar.
  const categories = lists.filter((item) => tasks?.some((task) => task.category === item));
  const category = filter && categories.includes(filter) ? filter : null;
  const all = (tasks ?? []).filter((task) => category === null || task.category === category);
  // Sayaçların bitişi yok; üst kart, pist ve bitenler yapılacak ve hedeflerden oluşur.
  const open = all.filter((task) => task.kind !== 'counter' && !isCompleted(task)).sort(byPinned);
  const done = all.filter(isCompleted).sort(byDueDate);
  const counters = all.filter((task) => task.kind === 'counter').sort(byPinned);
  const hero = open.find((task) => task.id === focusId) ?? open[0];
  const daysLeft = (task: Task) => (task.dueDate ? daysBetween(today, task.dueDate) : null);
  // Üstteki görev listede de kalır ki dokunulan satır kaybolmasın. İleri bir günde yapılacak iş
  // yalnızca bitiş gününde, hedef ise bitişine kadar her gün görünür.
  const planned = open.filter((task) => {
    if (day === 0) return true;
    const left = daysLeft(task);
    return left !== null && (task.kind === 'todo' ? left === day : left >= day);
  });
  const todos = planned.filter((task) => task.kind === 'todo');
  const goals = planned.filter((task) => task.kind === 'goal');
  const emptyText = error ? t('loadFailed') : tasks && tasks.length === 0 ? t('noTasks') : t('allDone');

  const heroFade = useFadeIn(hero?.id);
  const listFade = useFadeIn(`${view}-${day}`);

  const openTask = (id: number) => router.push({ pathname: '/task/[id]', params: { id } });
  // Dokunulan satır açılır; açık yapılacak ya da hedefse üstteki daireye de geçer.
  const toggle = (task: Task) => {
    setExpandedId((current) => (current === task.id ? null : task.id));
    if (task.kind !== 'counter' && !isCompleted(task)) setFocusId(task.id);
  };
  const rowProps = (task: Task) => ({
    expanded: expandedId === task.id,
    pinned: task.pinned,
    onPin: () =>
      change(async () => {
        await setPinned(db, task.id, !task.pinned);
        vibrate();
        setExpandedId(null);
      }),
    onDetails: () => openTask(task.id),
  });

  const dayDate = (offset: number) => {
    const date = parseIsoDate(today);
    date.setDate(date.getDate() + offset);
    return date;
  };
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';

  return (
    <View style={styles.flex}>
      <ScrollView style={styles.flex}>
        <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
          {/* Her parçanın yeri sabit; görev değişince alanın boyu oynamaz. */}
          <Animated.View style={[styles.heroBody, { opacity: heroFade }]}>
            {hero ? (
              <>
                <Pressable style={styles.titleSlot} onPress={() => openTask(hero.id)} accessibilityRole="button">
                  <Text style={styles.heroTitle} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
                    {hero.title}
                  </Text>
                </Pressable>
                <Text style={styles.heroWhen} numberOfLines={1}>
                  {hero.dueDate ? dueText(hero.dueDate, today, t) : t('noDate')}
                </Text>
                <View style={styles.dial}>
                  <Dial
                    key={hero.id}
                    percent={getPercent(hero)}
                    value={hero.target > 0 ? `${hero.current}/${hero.target}` : '✓'}
                    hint={t(hero.kind === 'goal' ? 'tapAdd' : hero.nextStep !== null ? 'tapStep' : 'tapDone')}
                    label={hero.target > 0 ? `${hero.title}, ${hero.current}/${hero.target}` : `${hero.title}, ${t('tapDone')}`}
                    onPress={() => act(hero)}
                  />
                </View>
                <Text style={styles.step} numberOfLines={1}>
                  {hero.nextStep ?? ' '}
                </Text>
                <Pressable
                  style={({ pressed }) => [styles.details, pressed && styles.detailsPressed]}
                  onPress={() => openTask(hero.id)}
                  accessibilityRole="button"
                >
                  <Text style={styles.detailsText}>{t('openDetails')} ›</Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.heroTitle}>{tasks || error ? emptyText : ''}</Text>
            )}
          </Animated.View>
          <View style={styles.undoSlot}>
            {taps.length > 0 && (
              <Pressable style={styles.link} onPress={undoTap} accessibilityRole="button">
                <Text style={styles.linkText}>{t('undoTap')}</Text>
              </Pressable>
            )}
          </View>
        </View>

        {view === 'plan' && (
          <View style={styles.week}>
            {WEEK.map((offset) => {
              const date = dayDate(offset);
              const selected = offset === day;
              const due = open.some((task) => daysLeft(task) === offset);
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
                  <View style={[styles.dot, due && (selected ? styles.dotSelected : styles.dotDue)]} />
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
        {categories.length > 1 && <CategoryFilter categories={categories} value={category} onChange={setFilter} />}

        <Animated.View style={[styles.list, { opacity: listFade }]}>
          {view === 'plan' ? (
            <>
              {[
                { title: t('todos'), items: todos },
                { title: t('goals'), items: goals },
              ].map(
                (group) =>
                  group.items.length > 0 && (
                    <View key={group.title}>
                      <SectionHeader title={group.title} count={group.items.length} />
                      {group.items.map((task) => (
                        <ExpandableRow key={task.id} {...rowProps(task)}>
                          <TaskRow
                            task={task}
                            today={today}
                            offset={day}
                            onPress={() => toggle(task)}
                            onAct={() => act(task)}
                          />
                        </ExpandableRow>
                      ))}
                    </View>
                  )
              )}
              {day === 0 && counters.length > 0 && (
                <>
                  <SectionHeader title={t('counters')} count={counters.length} />
                  {counters.map((task) => (
                    <ExpandableRow key={task.id} {...rowProps(task)}>
                      <CounterRow
                        task={task}
                        today={today}
                        onPress={() => toggle(task)}
                        onAct={() => act(task)}
                      />
                    </ExpandableRow>
                  ))}
                </>
              )}
              {tasks && planned.length === 0 && day > 0 && <Text style={styles.empty}>{t('nothingPlanned')}</Text>}
            </>
          ) : (
            <>
              <Text style={styles.hint}>{t('timelineHint')}</Text>
              <View style={styles.ruler}>
                <Text style={styles.rulerText}>{t('today')}</Text>
                <Text style={styles.rulerText}>{t('week1')}</Text>
                <Text style={styles.rulerText}>{t('week2')}</Text>
              </View>
              {open.filter((task) => task.dueDate !== null).map((task) => (
                <ExpandableRow key={task.id} {...rowProps(task)}>
                  <TimelineRow
                    task={task}
                    today={today}
                    onPress={() => toggle(task)}
                    onAct={() => act(task)}
                  />
                </ExpandableRow>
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
                  <ExpandableRow key={task.id} {...rowProps(task)}>
                    <TaskRow
                      task={task}
                      today={today}
                      offset={0}
                      onPress={() => toggle(task)}
                      onAct={() =>
                        task.kind === 'todo' ? change(() => setTaskDone(db, task.id, false)) : openTask(task.id)
                      }
                    />
                  </ExpandableRow>
                ))}
            </>
          )}
        </Animated.View>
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
      paddingBottom: 6,
      borderBottomLeftRadius: 34,
      borderBottomRightRadius: 34,
      backgroundColor: colors.hero,
    },
    heroTitle: { fontSize: 28, lineHeight: 33, fontWeight: '800', textAlign: 'center', color: colors.heroText },
    heroBody: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', minHeight: 326 },
    titleSlot: { minHeight: 34, justifyContent: 'flex-end' },
    undoSlot: { minHeight: 36 },
    heroWhen: { minHeight: 20, marginTop: 2, fontSize: 15, fontWeight: '500', color: colors.heroAccent },
    dial: { marginTop: 12 },
    step: { minHeight: 22, marginTop: 8, fontSize: 16, fontWeight: 'bold', textAlign: 'center', color: colors.heroText },
    details: {
      minHeight: 44,
      marginTop: 8,
      paddingHorizontal: 30,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 24,
      backgroundColor: colors.dial,
    },
    detailsPressed: { transform: [{ scale: 0.95 }] },
    detailsText: { fontSize: 18, fontWeight: 'bold', color: colors.onDial },
    link: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12 },
    linkText: { fontSize: 15, fontWeight: '600', textDecorationLine: 'underline', color: colors.heroText },
    week: { flexDirection: 'row', gap: 5, paddingHorizontal: 14, paddingTop: 16 },
    day: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 16, backgroundColor: colors.soft },
    daySelected: { backgroundColor: colors.strong },
    weekday: { fontSize: 12, color: colors.muted },
    dayNumber: { fontSize: 20, fontWeight: '800', color: colors.text },
    dayTextSelected: { color: colors.onStrong },
    dot: { width: 6, height: 6, borderRadius: 3, marginTop: 3 },
    dotDue: { backgroundColor: colors.strong },
    dotSelected: { backgroundColor: colors.onStrong },
    switch: { margin: 14 },
    list: { paddingHorizontal: 16, paddingBottom: 16 },
    hint: { marginBottom: 8, fontSize: 13, color: colors.muted },
    ruler: { flexDirection: 'row', justifyContent: 'space-between', paddingRight: 60 },
    rulerText: { fontSize: 13, fontWeight: '600', color: colors.muted },
    doneToggle: { minHeight: 48, justifyContent: 'center' },
    doneText: { fontSize: 15, fontWeight: '600', color: colors.muted },
    empty: { padding: 24, textAlign: 'center', color: colors.muted },
  });
