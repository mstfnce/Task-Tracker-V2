import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import type { Note } from '../types/task';
import { formatTimestamp } from '../utils/date';

type Props = {
  notes: Note[];
  onAdd: (text: string) => Promise<boolean>;
  onDelete: (id: number) => void;
};

export function TaskNotes({ notes, onAdd, onDelete }: Props) {
  const styles = useThemedStyles(createStyles);
  const { colors, language, t } = useSettings();
  const [draft, setDraft] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const adding = useRef(false); // çift basınca aynı not iki kez eklenmesin
  const text = draft.trim();

  const handleAdd = async () => {
    if (adding.current || !text) return;
    adding.current = true;
    // Kayıt başarısızsa yazılan metin alanda kalır.
    if (await onAdd(text)) setDraft('');
    adding.current = false;
  };

  return (
    <View style={styles.group}>
      <Text style={styles.title}>{t('notes')}</Text>
      <TextInput
        style={[styles.input, styles.divider]}
        value={draft}
        onChangeText={setDraft}
        placeholder={t('writeNote')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('writeNote')}
        multiline
      />
      <Pressable
        style={[styles.add, !text && styles.disabled]}
        disabled={!text}
        onPress={handleAdd}
        accessibilityRole="button"
      >
        <Text style={styles.addText}>+ {t('addNote')}</Text>
      </Pressable>
      {notes.map((note) => (
        <View key={note.id} style={[styles.note, styles.divider]}>
          <View style={styles.noteBody}>
            <Text style={styles.noteText} selectable>
              {note.text}
            </Text>
            <Text style={styles.date}>{formatTimestamp(note.createdAt, language)}</Text>
          </View>
          {/* Silme geri alınamaz; ilk dokunuş yalnızca onay ister. */}
          {confirmId === note.id ? (
            <View>
              <Pressable style={styles.action} onPress={() => onDelete(note.id)} accessibilityRole="button">
                <Text style={styles.delete}>{t('delete')}</Text>
              </Pressable>
              <Pressable style={styles.action} onPress={() => setConfirmId(null)} accessibilityRole="button">
                <Text style={styles.cancel}>{t('cancel')}</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={styles.action}
              onPress={() => setConfirmId(note.id)}
              accessibilityRole="button"
              accessibilityLabel={t('deleteNote')}
            >
              <Text style={styles.remove}>×</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    group: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    title: { padding: 12, fontSize: 18, fontWeight: 'bold', color: colors.text },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    input: { minHeight: 72, padding: 12, fontSize: 16, textAlignVertical: 'top', color: colors.text },
    add: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
    addText: { fontSize: 16, fontWeight: '600', color: colors.text },
    disabled: { opacity: 0.4 },
    note: { flexDirection: 'row', alignItems: 'flex-start' },
    noteBody: { flex: 1, padding: 12, gap: 4 },
    noteText: { fontSize: 16, color: colors.text },
    date: { fontSize: 14, color: colors.muted },
    action: { minWidth: 48, minHeight: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
    remove: { fontSize: 24, color: colors.danger },
    delete: { fontSize: 16, fontWeight: 'bold', color: colors.danger },
    cancel: { fontSize: 16, color: colors.muted },
  });
