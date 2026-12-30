import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { getLists } from '../db/lists';
import { DEFAULT_LISTS, type TaskInput, type TaskKind } from '../types/task';
import { formatDate } from '../utils/date';
import { listLabel } from '../utils/list';
import { parseWholeNumber } from '../utils/number';
import { Calendar } from './Calendar';
import { SegmentedControl } from './SegmentedControl';

type Props = {
  initial?: TaskInput;
  onCancel: () => void;
  onSave: (values: TaskInput) => Promise<void>;
};

type Errors = { title?: boolean; target?: boolean; dueDate?: boolean };

const KINDS: TaskKind[] = ['todo', 'counter', 'goal'];

// key yalnızca listedeki satırı ayırt eder; id veritabanındaki adımı gösterir.
type StepDraft = { key: number; id?: number; title: string };

export function TaskForm({ initial, onCancel, onSave }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors, language, t } = useSettings();
  const [kind, setKind] = useState<TaskKind>(initial?.kind ?? 'todo');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<string>(initial?.category ?? DEFAULT_LISTS[0]);
  const db = useSQLiteContext();
  const [lists, setLists] = useState<string[]>([]);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [target, setTarget] = useState(initial?.kind === 'goal' ? String(initial.target) : '');
  const [steps, setSteps] = useState<StepDraft[]>(
    () => initial?.steps.map(({ id, title: stepTitle }, key) => ({ key, id, title: stepTitle })) ?? []
  );
  const [multiple, setMultiple] = useState(initial?.multiple ?? false);
  const [weeklyTarget, setWeeklyTarget] = useState(initial?.weeklyTarget ?? 0);
  const nextKey = useRef(steps.length);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [showPicker, setShowPicker] = useState(false);
  const saving = useRef(false); // Save'e çift basınca iki kayıt oluşmasın

  useEffect(() => {
    getLists(db)
      .then((names) => {
        setLists(names);
        // Varsayılan liste silinmişse kalan ilk liste seçilir.
        setCategory((current) => (names.includes(current) ? current : (names[0] ?? current)));
      })
      .catch((e) => console.error('Listeler okunamadı', e));
  }, [db]);

  const handleSave = async () => {
    if (saving.current) return;

    const cleanTitle = title.trim();
    const targetNumber = parseWholeNumber(target);
    const filledSteps = steps
      .map(({ id, title: stepTitle }) => ({ id, title: stepTitle.trim() }))
      .filter((step) => step.title !== '');

    const nextErrors: Errors = {
      title: !cleanTitle,
      target: kind === 'goal' && targetNumber < 1,
      dueDate: kind === 'goal' && !dueDate,
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    saving.current = true;
    try {
      await onSave({
        kind,
        title: cleanTitle,
        category,
        description: description.trim(),
        target: kind === 'goal' ? targetNumber : 1,
        steps: kind === 'todo' ? filledSteps : [],
        dueDate: kind === 'counter' ? null : dueDate || null,
        multiple: kind === 'counter' && multiple,
        weeklyTarget: kind === 'counter' ? weeklyTarget : 0,
        note: note.trim(),
      });
    } catch (e) {
      console.error('Görev kaydedilemedi', e);
      Alert.alert(t('failed'));
      saving.current = false; // başarılıysa ekran kapanıyor, kilit açılmaz
    }
  };

  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.actions}>
          <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.cancel}>{t('cancel')}</Text>
          </Pressable>
          <Pressable onPress={handleSave} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.save}>{t('save')}</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading} accessibilityRole="header">
            {t(initial ? 'editTask' : 'newTask')}
          </Text>

          <Text style={styles.section}>{t('taskDetails')}</Text>
          <View style={styles.group}>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder={t('title')}
              placeholderTextColor={colors.muted}
              accessibilityLabel={t('title')}
              maxLength={80}
            />
            <View style={[styles.categories, styles.divider]}>
              {lists.map((item) => {
                const selected = item === category;
                return (
                  <Pressable
                    key={item}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => setCategory(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{listLabel(item, t)}</Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              style={[styles.input, styles.description, styles.divider]}
              value={description}
              onChangeText={setDescription}
              placeholder={t('description')}
              placeholderTextColor={colors.muted}
              accessibilityLabel={t('description')}
              multiline
            />
          </View>
          {errors.title && <Text style={styles.error}>{t('titleRequired')}</Text>}

          {/* Tür sonradan değişmez, girilmiş ilerleme anlamını yitirmesin. */}
          {!initial && (
            <>
              <Text style={styles.section}>{t('taskType')}</Text>
              <View style={styles.kinds}>
                {KINDS.map((item) => {
                  const selected = item === kind;
                  return (
                    <Pressable
                      key={item}
                      style={[styles.kind, selected && styles.kindSelected]}
                      onPress={() => {
                        setKind(item);
                        setShowPicker(false);
                        setErrors({});
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                    >
                      <Text style={[styles.kindTitle, selected && styles.kindTextSelected]}>{t(`kind_${item}`)}</Text>
                      <Text style={[styles.kindText, selected && styles.kindTextSelected]}>
                        {t(`kind_${item}_desc`)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {kind === 'counter' && (
            <View style={styles.block}>
              <SegmentedControl<'once' | 'many'>
                options={[
                  { key: 'once', label: t('onceDaily') },
                  { key: 'many', label: t('manyDaily') },
                ]}
                value={multiple ? 'many' : 'once'}
                onChange={(value) => setMultiple(value === 'many')}
              />
              <Text style={styles.section}>{t('weeklyGoal')}</Text>
              <View style={styles.weekGoals}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((days) => {
                  const selected = days === weeklyTarget;
                  return (
                    <Pressable
                      key={days}
                      style={[styles.weekGoal, selected && styles.chipSelected]}
                      onPress={() => setWeeklyTarget(days)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]} numberOfLines={1}>
                        {days === 0 ? t('none') : days}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {kind === 'goal' && (
            <View style={[styles.group, styles.block]}>
              <TextInput
                style={styles.input}
                value={target}
                onChangeText={setTarget}
                placeholder={t('targetAmount')}
                placeholderTextColor={colors.muted}
                accessibilityLabel={t('targetAmount')}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>
          )}
          {errors.target && <Text style={styles.error}>{t('targetRequired')}</Text>}

          {kind === 'todo' && (
            <>
              <Text style={styles.section}>{t('stepsOptional')}</Text>
              <View style={styles.group}>
                {steps.map((step, index) => (
                  <View key={step.key} style={[styles.stepRow, index > 0 && styles.divider]}>
                    <TextInput
                      style={[styles.input, styles.stepInput]}
                      value={step.title}
                      onChangeText={(text) =>
                        setSteps((prev) =>
                          prev.map((item) => (item.key === step.key ? { ...item, title: text } : item))
                        )
                      }
                      placeholder={`${t('step')} ${index + 1}`}
                      placeholderTextColor={colors.muted}
                      accessibilityLabel={`${t('step')} ${index + 1}`}
                      maxLength={80}
                    />
                    <Pressable
                      style={styles.removeStep}
                      onPress={() => setSteps((prev) => prev.filter((item) => item.key !== step.key))}
                      accessibilityRole="button"
                      accessibilityLabel={`${t('removeStep')} ${index + 1}`}
                    >
                      <Text style={styles.removeText}>×</Text>
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  style={[styles.addStep, steps.length > 0 && styles.divider]}
                  onPress={() => {
                    const key = nextKey.current++;
                    setSteps((prev) => [...prev, { key, title: '' }]);
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.addStepText}>+ {t('addStep')}</Text>
                </Pressable>
              </View>
            </>
          )}

          {kind !== 'counter' && (
            <View style={[styles.group, styles.block]}>
              <Pressable
                style={styles.dateRow}
                onPress={() => {
                  Keyboard.dismiss();
                  setShowPicker((visible) => !visible);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.dateLabel}>{t(kind === 'todo' ? 'dueDateOptional' : 'dueDate')}</Text>
                <Text style={styles.dateValue}>{dueDate ? formatDate(dueDate, language) : t('choose')}</Text>
              </Pressable>
              {kind === 'todo' && dueDate !== '' && (
                <Pressable
                  style={[styles.addStep, styles.divider]}
                  onPress={() => setDueDate('')}
                  accessibilityRole="button"
                >
                  <Text style={styles.removeDate}>{t('clearDate')}</Text>
                </Pressable>
              )}
            </View>
          )}
          {errors.dueDate && <Text style={styles.error}>{t('dueDateRequired')}</Text>}

          {showPicker && kind !== 'counter' && (
            <Calendar
              value={dueDate}
              onChange={(date) => {
                setShowPicker(false);
                setDueDate(date);
              }}
            />
          )}

          {/* Sonraki notlar detay ekranından eklenir. */}
          {!initial && (
            <>
              <Text style={styles.section}>{t('noteSection')}</Text>
              <View style={styles.group}>
                <TextInput
                  style={[styles.input, styles.note]}
                  value={note}
                  onChangeText={setNote}
                  placeholder={t('writeNote')}
                  placeholderTextColor={colors.muted}
                  accessibilityLabel={t('writeNote')}
                  multiline
                />
              </View>
            </>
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
    cancel: { fontSize: 18, fontWeight: '600', color: colors.muted },
    save: { fontSize: 18, fontWeight: 'bold', color: colors.text },
    content: { paddingHorizontal: 24, paddingBottom: 32 },
    heading: { marginTop: 8, fontSize: 30, fontWeight: 'bold', color: colors.text },
    section: { marginTop: 24, marginBottom: 8, fontSize: 14, color: colors.muted },
    group: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    input: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text },
    description: { minHeight: 112, textAlignVertical: 'top' },
    note: { minHeight: 80, textAlignVertical: 'top' },
    categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10 },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9, backgroundColor: colors.soft },
    chipSelected: { backgroundColor: colors.accent },
    chipText: { fontSize: 14, color: colors.text },
    chipTextSelected: { fontWeight: 'bold', color: colors.onAccent },
    dateRow: {
      minHeight: 48,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dateLabel: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    dateValue: { fontSize: 16, color: colors.text },
    block: { marginTop: 16 },
    weekGoals: { flexDirection: 'row', gap: 6 },
    weekGoal: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: colors.soft },
    kinds: { gap: 8 },
    kind: { padding: 12, borderRadius: 12, backgroundColor: colors.soft },
    kindSelected: { backgroundColor: colors.accent },
    kindTitle: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    kindText: { fontSize: 13, color: colors.muted },
    kindTextSelected: { color: colors.onAccent },
    removeDate: { fontSize: 15, color: colors.danger },
    stepRow: { flexDirection: 'row', alignItems: 'center' },
    stepInput: { flex: 1 },
    removeStep: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    removeText: { fontSize: 24, color: colors.danger },
    addStep: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
    addStepText: { fontSize: 16, fontWeight: '600', color: colors.text },
    error: { marginTop: 6, fontSize: 14, color: colors.danger },
  });
