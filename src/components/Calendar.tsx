import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';
import { parseIsoDate, toIsoDate } from '../utils/date';
import { dueText } from '../utils/due';

type Props = { value: string; onChange: (date: string) => void };

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// Pazartesiyle başlayan aylık takvim; hızlı seçimler üstte durur.
export function Calendar({ value, onChange }: Props) {
  const styles = useThemedStyles(createStyles);
  const { language, t } = useSettings();
  const now = new Date();
  const today = toIsoDate(now);
  const [month, setMonth] = useState(() => {
    const start = value ? parseIsoDate(value) : now;
    return new Date(start.getFullYear(), start.getMonth(), 1);
  });
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';

  const offset = (month.getDay() + 6) % 7; // ayın ilk gününden önceki boş hücreler
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, index) =>
    index < offset || index >= offset + length ? null : addDays(month, index - offset)
  );
  // 1 Ocak 2024 pazartesidir.
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Date(2024, 0, 1 + index).toLocaleDateString(locale, { weekday: 'short' })
  );

  const move = (step: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const quick = [
    { label: t('today'), date: toIsoDate(now) },
    { label: t('tomorrow'), date: toIsoDate(addDays(now, 1)) },
    { label: t('nextWeek'), date: toIsoDate(addDays(now, 7)) },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.quick}>
        {quick.map((item) => (
          <Pressable
            key={item.label}
            style={[styles.chip, item.date === value && styles.selected]}
            onPress={() => onChange(item.date)}
            accessibilityRole="button"
          >
            <Text style={[styles.chipText, item.date === value && styles.selectedText]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.header}>
        <Pressable style={styles.arrow} onPress={() => move(-1)} accessibilityRole="button" accessibilityLabel={t('prevMonth')}>
          <Text style={styles.arrowText}>‹</Text>
        </Pressable>
        <Text style={styles.month}>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</Text>
        <Pressable style={styles.arrow} onPress={() => move(1)} accessibilityRole="button" accessibilityLabel={t('nextMonth')}>
          <Text style={styles.arrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {weekdays.map((day) => (
          <Text key={day} style={[styles.cell, styles.weekday]}>
            {day}
          </Text>
        ))}
        {cells.map((date, index) => {
          if (!date) return <View key={index} style={styles.cell} />;
          const iso = toIsoDate(date);
          const selected = iso === value;
          return (
            <Pressable
              key={iso}
              style={styles.cell}
              onPress={() => onChange(iso)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={date.toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
            >
              <View style={[styles.day, iso === today && styles.today, selected && styles.selected]}>
                <Text style={[styles.dayText, iso < today && styles.past, selected && styles.selectedText]}>
                  {date.getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {value !== '' && <Text style={styles.footer}>{dueText(value, today, t)}</Text>}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: { marginTop: 12, padding: 12, gap: 8, borderRadius: 24, backgroundColor: colors.soft },
    quick: { flexDirection: 'row', gap: 6 },
    chip: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    arrowText: { fontSize: 30, color: colors.text },
    month: { fontSize: 20, fontWeight: '800', color: colors.text },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cell: { width: '14.285%', height: 40, alignItems: 'center', justifyContent: 'center' },
    weekday: { height: 24, textAlign: 'center', fontSize: 12, color: colors.muted },
    day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    today: { borderWidth: 2, borderColor: colors.strong },
    selected: { backgroundColor: colors.strong, borderColor: colors.strong },
    dayText: { fontSize: 15, fontWeight: '600', color: colors.text },
    past: { color: colors.muted, opacity: 0.6 },
    selectedText: { color: colors.onStrong },
    footer: { textAlign: 'center', fontSize: 13, fontWeight: '600', color: colors.muted },
  });
