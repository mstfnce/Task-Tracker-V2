import { StyleSheet, View } from 'react-native';

import { useSettings } from '../context/SettingsContext';
import { parseIsoDate, toIsoDate } from '../utils/date';

const OFFSETS = [6, 5, 4, 3, 2, 1, 0];

// Son 7 gün, soldan sağa; sonuncusu bugün ve halkayla ayrılır.
export function WeekDots({ week, today }: { week: string[]; today: string }) {
  const { colors, t } = useSettings();
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel={`${t('last7')}: ${week.length}`}>
      {OFFSETS.map((offset) => {
        const date = parseIsoDate(today);
        date.setDate(date.getDate() - offset);
        const counted = week.includes(toIsoDate(date));
        return (
          <View
            key={offset}
            style={[
              styles.dot,
              { backgroundColor: counted ? colors.strong : colors.border },
              offset === 0 && [styles.today, { borderColor: colors.muted }],
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 5, paddingVertical: 4 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  today: { borderWidth: 2 },
});
