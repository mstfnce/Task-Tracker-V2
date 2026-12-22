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

import { CATEGORIES, type TaskInput } from '../types/task';
import { formatDate, parseIsoDate, toIsoDate } from '../utils/date';

type Props = {
  heading: string;
  initial?: TaskInput;
  onCancel: () => void;
  onSave: (values: TaskInput) => Promise<void>;
};

type Errors = { title?: string; target?: string; dueDate?: string };

export function TaskForm({ heading, initial, onCancel, onSave }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [target, setTarget] = useState(initial ? String(initial.target) : '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [showPicker, setShowPicker] = useState(false);
  const saving = useRef(false); // Save'e çift basınca iki kayıt oluşmasın

  const handleSave = async () => {
    if (saving.current) return;

    const cleanTitle = title.trim();
    const cleanTarget = target.trim();
    const targetNumber = /^\d+$/.test(cleanTarget) ? Number(cleanTarget) : 0;

    const nextErrors: Errors = {};
    if (!cleanTitle) nextErrors.title = 'Enter a title';
    if (targetNumber < 1) nextErrors.target = 'Enter a whole number greater than 0';
    if (!dueDate) nextErrors.dueDate = 'Choose a due date';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    saving.current = true;
    try {
      await onSave({
        title: cleanTitle,
        category,
        description: description.trim(),
        target: targetNumber,
        dueDate,
      });
    } catch (e) {
      console.error('Görev kaydedilemedi', e);
      Alert.alert('Task not saved', 'Something went wrong. Please try again.');
      saving.current = false; // başarılıysa ekran kapanıyor, kilit açılmaz
    }
  };

  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.actions}>
          <Pressable onPress={onCancel} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Pressable onPress={handleSave} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.save}>Save</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading} accessibilityRole="header">
            {heading}
          </Text>

          <Text style={styles.section}>TASK DETAILS</Text>
          <View style={styles.group}>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor="#767676"
              accessibilityLabel="Title"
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
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              style={[styles.input, styles.description, styles.divider]}
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              placeholderTextColor="#767676"
              accessibilityLabel="Description"
              multiline
            />
          </View>
          {errors.title && <Text style={styles.error}>{errors.title}</Text>}

          <Text style={styles.section}>TARGET</Text>
          <View style={styles.group}>
            <TextInput
              style={styles.input}
              value={target}
              onChangeText={setTarget}
              placeholder="Target Amount"
              placeholderTextColor="#767676"
              accessibilityLabel="Target Amount"
              keyboardType="number-pad"
              maxLength={6}
            />
            <Pressable
              style={[styles.dateRow, styles.divider]}
              onPress={() => {
                Keyboard.dismiss();
                setShowPicker((visible) => !visible);
              }}
              accessibilityRole="button"
            >
              <Text style={styles.dateLabel}>Due Date</Text>
              <Text style={styles.dateValue}>{dueDate ? formatDate(dueDate) : 'Choose'}</Text>
            </Pressable>
          </View>
          {errors.target && <Text style={styles.error}>{errors.target}</Text>}
          {errors.dueDate && <Text style={styles.error}>{errors.dueDate}</Text>}

          {showPicker && (
            <DateTimePicker
              value={dueDate ? parseIsoDate(dueDate) : new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onValueChange={(_event, date) => {
                setShowPicker(false);
                setDueDate(toIsoDate(date));
              }}
              onDismiss={() => setShowPicker(false)}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  cancel: { fontSize: 18, color: '#CC2F2F' },
  save: { fontSize: 18, color: '#237A27' },
  content: { paddingHorizontal: 24, paddingBottom: 32 },
  heading: { marginTop: 8, fontSize: 30, fontWeight: 'bold' },
  section: { marginTop: 24, marginBottom: 8, fontSize: 14, color: '#6B6B6B' },
  group: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  divider: { borderTopWidth: 1, borderTopColor: '#CCCCCC' },
  input: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: '#000000' },
  description: { minHeight: 112, textAlignVertical: 'top' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9, backgroundColor: '#ECECEC' },
  chipSelected: { backgroundColor: '#7763B8' },
  chipText: { fontSize: 14, color: '#444444' },
  chipTextSelected: { color: '#FFFFFF' },
  dateRow: {
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateLabel: { fontSize: 16, fontWeight: 'bold' },
  dateValue: { fontSize: 16, color: '#444444' },
  error: { marginTop: 6, fontSize: 14, color: '#CC2F2F' },
});
