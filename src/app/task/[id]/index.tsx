import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '../../../components/ProgressBar';
import { TaskNotFound } from '../../../components/TaskNotFound';
import { TaskNotes } from '../../../components/TaskNotes';
import { WeekDots } from '../../../components/WeekDots';
import { useSettings, useThemedStyles } from '../../../context/SettingsContext';
import {
  addNote,
  addProgress,
  deleteNote,
  deleteTask,
  getNotes,
  getRecentProgress,
  getSteps,
  getTask,
  setPinned,
  setStepDone,
  setTaskDone,
} from '../../../db/tasks';
import type { Colors } from '../../../theme/colors';
import { daysThisWeek, getPercent, isCompleted, isOverdue, type Note, type ProgressEntry, type Step, type Task } from '../../../types/task';
import { formatDate, formatTimestamp, toIsoDate } from '../../../utils/date';
import { vibrate } from '../../../utils/haptics';
import { listLabel } from '../../../utils/list';
import { parseWholeNumber } from '../../../utils/number';

type Details = { task: Task; steps: Step[]; history: ProgressEntry[]; notes: Note[] };

export default function TaskDetailScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  const { colors, language, t } = useSettings();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  // undefined: yükleniyor, null: bulunamadı
  const [details, setDetails] = useState<Details | null | undefined>(undefined);
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState(false);

  const load = useCallback(async () => {
    try {
      const task = await getTask(db, taskId);
      setDetails(
        task && {
          task,
          steps: await getSteps(db, taskId),
          history: await getRecentProgress(db, taskId),
          notes: await getNotes(db, taskId),
        }
      );
    } catch (e) {
      console.error('Görev okunamadı', e);
      setDetails(null);
    }
  }, [db, taskId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (details === undefined) return null;
  if (details === null) return <TaskNotFound />;

  const { task, steps, history, notes } = details;
  const percent = getPercent(task);
  const completed = isCompleted(task);
  const overdue = isOverdue(task, toIsoDate(new Date()));

  const change = async (action: () => Promise<void>) => {
    let saved = false;
    try {
      await action();
      saved = true;
      vibrate();
    } catch (e) {
      console.error('Değişiklik kaydedilemedi', e);
      Alert.alert(t('failed'));
    }
    await load();
    return saved;
  };

  const handleAddAmount = async () => {
    const value = parseWholeNumber(amount);
    setAmountError(value < 1);
    if (value < 1) return;
    setAmount('');
    await change(() => addProgress(db, taskId, value));
  };

  const handleDelete = async () => {
    try {
      await deleteTask(db, taskId);
      router.back(); // geri alma çubuğu ana ekranda çıkar
    } catch (e) {
      console.error('Görev silinemedi', e);
      Alert.alert(t('failed'));
    }
  };

  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.actions}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.link}>{t('back')}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/task/[id]/edit', params: { id: taskId } })}
            accessibilityRole="button"
            hitSlop={12}
          >
            <Text style={styles.link}>{t('edit')}</Text>
          </Pressable>
          <Pressable onPress={handleDelete} accessibilityRole="button" hitSlop={12}>
            <Text style={[styles.link, styles.delete]}>{t('delete')}</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading} accessibilityRole="header">
            {task.title}
          </Text>
          <Pressable
            style={styles.pin}
            onPress={() => change(() => setPinned(db, taskId, !task.pinned))}
            accessibilityRole="button"
            accessibilityState={{ selected: task.pinned }}
          >
            <Text style={styles.pinText}>{t(task.pinned ? 'unpin' : 'pin')}</Text>
          </Pressable>

          {(task.kind === 'goal' || steps.length > 0) && (
          <View style={styles.group}>
            <Text style={styles.groupTitle}>{t('progress')}</Text>
            <View style={[styles.groupBody, styles.divider]}>
              <ProgressBar percent={percent} height={8} />
              <View style={styles.row}>
                <Text style={styles.info}>
                  {task.current}/{task.target}
                </Text>
                <Text style={styles.info}>{listLabel(task.category, t)}</Text>
                <Text style={styles.percent}>{percent}%</Text>
              </View>
            </View>
            {steps.map((step) => (
              <Pressable
                key={step.id}
                style={[styles.step, styles.divider]}
                onPress={() => change(() => setStepDone(db, step.id, !step.done))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: step.done }}
              >
                <View style={[styles.checkbox, step.done && styles.checkboxDone]}>
                  {step.done && <Text style={styles.check}>✓</Text>}
                </View>
                <Text style={[styles.stepText, step.done && styles.stepDone]}>{step.title}</Text>
              </Pressable>
            ))}
          </View>
          )}

          {task.kind === 'todo' && (
            <Pressable
              style={styles.button}
              onPress={() => change(() => setTaskDone(db, taskId, !task.done))}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>{t(task.done ? 'markUndone' : 'markDone')}</Text>
            </Pressable>
          )}

          {task.kind === 'counter' && (
            <>
              <View style={styles.group}>
                <Text style={styles.groupTitle}>{t('last7')}</Text>
                <View style={[styles.groupBody, styles.divider]}>
                  <WeekDots week={task.week} today={toIsoDate(new Date())} />
                  {task.weeklyTarget > 0 && (
                    <Text style={styles.bodyText}>
                      {t('weekProgress')
                        .replace('{done}', String(daysThisWeek(task.week, toIsoDate(new Date()))))
                        .replace('{target}', String(task.weeklyTarget))}
                    </Text>
                  )}
                  <View style={styles.row}>
                    <Text style={styles.info}>{t('totalDays').replace('{n}', String(task.activeDays))}</Text>
                    {task.multiple && (
                      <Text style={styles.info}>{t('totalCount').replace('{n}', String(task.current))}</Text>
                    )}
                    <Text style={styles.info}>{t('todayCount').replace('{n}', String(task.today))}</Text>
                  </View>
                </View>
              </View>
              <Pressable
                style={[styles.button, !task.multiple && task.today > 0 && styles.disabled]}
                disabled={!task.multiple && task.today > 0}
                onPress={() => change(() => addProgress(db, taskId, 1))}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>
                  {task.multiple ? '+1' : t(task.today > 0 ? 'doneToday' : 'didToday')}
                </Text>
              </Pressable>
              {task.today > 0 && (
                <Pressable
                  style={styles.undo}
                  onPress={() => change(() => addProgress(db, taskId, -1))}
                  accessibilityRole="button"
                >
                  <Text style={styles.info}>{t('undoToday')}</Text>
                </Pressable>
              )}
            </>
          )}

          {task.kind === 'goal' && (
            <>
              <View style={styles.controls}>
                <Pressable
                  style={[styles.round, task.current === 0 && styles.disabled]}
                  disabled={task.current === 0}
                  onPress={() => change(() => addProgress(db, taskId, -1))}
                  accessibilityRole="button"
                >
                  <Text style={styles.roundText}>−1</Text>
                </Pressable>
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={setAmount}
                  editable={!completed}
                  placeholder={t('amount')}
                  placeholderTextColor={colors.muted}
                  accessibilityLabel={t('amount')}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <Pressable
                  style={[styles.round, completed && styles.disabled]}
                  disabled={completed}
                  onPress={() => change(() => addProgress(db, taskId, 1))}
                  accessibilityRole="button"
                >
                  <Text style={styles.roundText}>+1</Text>
                </Pressable>
              </View>
              {amountError && <Text style={styles.error}>{t('amountRequired')}</Text>}
              <Pressable
                style={[styles.button, completed && styles.disabled]}
                disabled={completed}
                onPress={handleAddAmount}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>{t('addProgress')}</Text>
              </Pressable>
            </>
          )}

          {task.description !== '' && (
            <View style={styles.group}>
              <Text style={styles.groupTitle}>{t('description')}</Text>
              <Text style={[styles.groupBody, styles.divider, styles.bodyText]}>{task.description}</Text>
            </View>
          )}

          {task.dueDate !== null && (
            <View style={styles.group}>
              <Text style={styles.groupTitle}>{t('dueDate')}</Text>
              <Text style={[styles.groupBody, styles.divider, styles.bodyText, overdue && styles.overdue]}>
                {formatDate(task.dueDate, language)}
                {overdue ? ` · ${t('overdue')}` : ''}
              </Text>
            </View>
          )}

          <TaskNotes
            notes={notes}
            onAdd={(text) => change(() => addNote(db, taskId, text))}
            onDelete={(noteId) => change(() => deleteNote(db, noteId))}
          />

          {task.kind !== 'todo' && history.length > 0 && (
            <View style={styles.group}>
              <Text style={styles.groupTitle}>{t('history')}</Text>
              <ScrollView style={[styles.history, styles.divider]} nestedScrollEnabled persistentScrollbar>
                {history.map((entry, index) => (
                  <View key={entry.id} style={[styles.historyRow, index > 0 && styles.divider]}>
                    <Text style={styles.bodyText}>{entry.amount > 0 ? `+${entry.amount}` : `−${-entry.amount}`}</Text>
                    <Text style={styles.info}>{formatTimestamp(entry.createdAt, language)}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    actions: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
    link: { fontSize: 18, fontWeight: '600', color: colors.text },
    delete: { color: colors.danger },
    content: { paddingHorizontal: 24, paddingBottom: 32, gap: 16 },
    heading: { marginTop: 8, fontSize: 30, fontWeight: 'bold', color: colors.text },
    pin: {
      minHeight: 44,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: 22,
      backgroundColor: colors.soft,
    },
    pinText: { fontSize: 14, fontWeight: '600', color: colors.text },
    group: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    groupTitle: { padding: 12, fontSize: 18, fontWeight: 'bold', color: colors.text },
    groupBody: { padding: 12, gap: 12 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    info: { fontSize: 15, color: colors.muted },
    percent: { fontSize: 15, color: colors.success },
    bodyText: { fontSize: 16, color: colors.text },
    overdue: { fontWeight: 'bold', color: colors.danger },
    step: { minHeight: 48, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
    checkbox: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.muted,
      borderRadius: 6,
    },
    checkboxDone: { borderColor: colors.accent, backgroundColor: colors.accent },
    check: { fontSize: 14, lineHeight: 18, fontWeight: 'bold', color: colors.onAccent },
    stepText: { flex: 1, fontSize: 16, color: colors.text },
    stepDone: { color: colors.muted, textDecorationLine: 'line-through' },
    controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    round: {
      width: 52,
      height: 52,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 26,
      backgroundColor: colors.soft,
    },
    roundText: { fontSize: 18, fontWeight: 'bold', color: colors.text },
    input: {
      flex: 1,
      minWidth: 0,
      minHeight: 48,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      fontSize: 16,
      textAlign: 'center',
      color: colors.text,
      backgroundColor: colors.surface,
    },
    button: {
      minHeight: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    buttonText: { fontSize: 16, fontWeight: 'bold', color: colors.onAccent },
    disabled: { opacity: 0.4 },
    undo: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    error: { fontSize: 14, color: colors.danger },
    // Yaklaşık 4,5 satır: yarım görünen satır devamı olduğunu belli eder.
    history: { maxHeight: 208 },
    historyRow: { padding: 12, flexDirection: 'row', justifyContent: 'space-between' },
  });
