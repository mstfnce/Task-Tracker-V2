import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import { addList, deleteList, getLists } from '../db/lists';
import type { Colors } from '../theme/colors';
import { listLabel } from '../utils/list';

// Ayarlardaki liste ekleme ve silme bölümü.
export function ListManager() {
  const db = useSQLiteContext();
  const styles = useThemedStyles(createStyles);
  const { colors, t } = useSettings();
  const [lists, setLists] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLists(await getLists(db));
    } catch (e) {
      console.error('Listeler okunamadı', e);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => setConfirming(null);
    }, [load])
  );

  const change = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      console.error('Liste kaydedilemedi', e);
      Alert.alert(t('failed'));
    }
    await load();
  };

  const add = () => {
    const clean = name.trim();
    if (!clean) return;
    setName('');
    // Aynı ad, büyük küçük harf ya da çeviri farkıyla ikinci kez eklenmesin.
    const same = (text: string) => text.toLocaleLowerCase() === clean.toLocaleLowerCase();
    if (lists.some((item) => same(item) || same(listLabel(item, t)))) return;
    change(() => addList(db, clean));
  };

  return (
    <View style={styles.group}>
      {lists.map((item) => (
        <View key={item} style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>
            {listLabel(item, t)}
          </Text>
          {lists.length > 1 && (
            <Pressable
              style={styles.action}
              onPress={() => {
                if (confirming !== item) return setConfirming(item);
                setConfirming(null);
                change(() => deleteList(db, item));
              }}
              accessibilityRole="button"
              accessibilityLabel={`${t('delete')}: ${listLabel(item, t)}`}
            >
              <Text style={styles.delete}>{confirming === item ? t('confirmDelete') : '×'}</Text>
            </Pressable>
          )}
        </View>
      ))}
      {confirming !== null && <Text style={styles.note}>{t('deleteListNote')}</Text>}
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
          placeholder={t('newList')}
          placeholderTextColor={colors.muted}
          accessibilityLabel={t('newList')}
          returnKeyType="done"
          maxLength={20}
        />
        <Pressable style={styles.action} onPress={add} accessibilityRole="button">
          <Text style={styles.add}>{t('add')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    group: { borderRadius: 16, paddingHorizontal: 14, backgroundColor: colors.soft },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
    name: { flex: 1, fontSize: 16, color: colors.text },
    action: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
    delete: { fontSize: 18, fontWeight: '600', color: colors.danger },
    note: { fontSize: 13, color: colors.muted },
    input: { flex: 1, minWidth: 0, minHeight: 48, fontSize: 16, color: colors.text },
    add: { fontSize: 15, fontWeight: 'bold', color: colors.text },
  });
