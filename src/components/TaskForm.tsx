import DateTimePicker from '@react-native-community/datetimepicker';
import { useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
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
import { CATEGORIES, type Category, type TaskInput, type TaskKind } from '../types/task';
import { formatDate, parseIsoDate, toIsoDate } from '../utils/date';
import { parseWholeNumber } from '../utils/number';
import { SegmentedControl } from './SegmentedControl';

type Props = {
  initial?: TaskInput;
  onCancel: () => void;
  onSave: (values: TaskInput) => Promise<void>;
};

type Errors = { title?: boolean; target?: boolean; steps?: boolean; dueDate?: boolean };

// key yalnızca listedeki satırı ayırt eder; id veritabanındaki adımı gösterir.
type StepDraft = { key: number; id?: number; title: string };

export function TaskForm({ initial, onCancel, onSave }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors, isDark, language, t } = useSettings();
  const [kind, setKind] = useState<TaskKind>(initial?.kind ?? 'count');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<Category>(initial?.category ?? CATEGORIES[0]);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [target, setTarget] = useState(initial?.kind === 'count' ? String(initial.target) : '');
  const [steps, setSteps] = useState<StepDraft[]>(() =>
    initial?.steps.length
      ? initial.steps.map(({ id, title: stepTitle }, key) => ({ key, id, title: stepTitle }))
      : [{ key: 0, title: '' }]
  );
  const nextKey = useRef(steps.length);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [showPicker, setShowPicker] = useState(false);
  const saving = useRef(false); // Save'e çift basınca iki kayıt oluşmasın

  const handleSave = async () => {
    if (saving.current) return;

    const cleanTitle = title.trim();
    const targetNumber = parseWholeNumber(target);
    const filledSteps = steps
      .map(({ id, title: stepTitle }) => ({ id, title: stepTitle.trim() }))
      .filter((step) => step.title !== '');

    const nextErrors: Errors = {
      title: !cleanTitle,
      target: kind === 'count' && targetNumber < 1,
      steps: kind === 'steps' && filledSteps.length === 0,
      dueDate: !dueDate,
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
        target: targetNumber,
        steps: kind === 'steps' ? filledSteps : [],
        dueDate,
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
              {CATEGORIES.map((item) => {
                const selected = item === category;
                return (
                  <Pressable
                    key={item}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => setCategory(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{t(item)}</Text>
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

          <Text style={styles.section}>{t('target')}</Text>
          {/* Tür sonradan değişmez, girilmiş ilerleme anlamını yitirmesin. */}
          {!initial && (
            <View style={styles.kind}>
              <SegmentedControl<TaskKind>
                options={[
                  { key: 'count', label: t('kind_count') },
                  { key: 'steps', label: t('kind_steps') },
                ]}
                value={kind}
                onChange={setKind}
              />
            </View>
          )}
          <View style={styles.group}>
            {kind === 'count' ? (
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
            ) : (
              <>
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
              </>
            )}
            <Pressable
              style={[styles.dateRow, styles.divider]}
              onPress={() => {
                Keyboard.dismiss();
                setShowPicker((visible) => !visible);
              }}
              accessibilityRole="button"
            >
              <Text style={styles.dateLabel}>{t('dueDate')}</Text>
              <Text style={styles.dateValue}>{dueDate ? formatDate(dueDate, language) : t('choose')}</Text>
            </Pressable>
          </View>
          {errors.target && <Text style={styles.error}>{t('targetRequired')}</Text>}
          {errors.steps && <Text style={styles.error}>{t('stepsRequired')}</Text>}
          {errors.dueDate && <Text style={styles.error}>{t('dueDateRequired')}</Text>}

          {showPicker && (
            <DateTimePicker
              value={dueDate ? parseIsoDate(dueDate) : new Date()}
              mode="date"
              themeVariant={isDark ? 'dark' : 'light'}
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onValueChange={(_event, date) => {
                setShowPicker(false);
                setDueDate(toIsoDate(date));
              }}
              onDismiss={() => setShowPicker(false)}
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
    kind: { marginBottom: 8 },
    stepRow: { flexDirection: 'row', alignItems: 'center' },
    stepInput: { flex: 1 },
    removeStep: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    removeText: { fontSize: 24, color: colors.danger },
    addStep: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
    addStepText: { fontSize: 16, fontWeight: '600', color: colors.text },
    error: { marginTop: 6, fontSize: 14, color: colors.danger },
  });
