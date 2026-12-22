import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useSettings } from '../context/SettingsContext';

const SIZE = 150;
const STROKE = 10;
const CENTER = SIZE / 2;
const RADIUS = (SIZE - STROKE) / 2 - 1; // 1 birim pay: kenar kırpılmasın
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutProgress({ percent }: { percent: number }) {
  const { colors } = useSettings();
  const value = Math.min(100, Math.max(0, percent));
  const filled = (value / 100) * CIRCUMFERENCE;

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={styles.ring}>
        <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={colors.track} strokeWidth={STROKE} fill="none" />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={value >= 100 ? colors.success : colors.ring}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={[filled, CIRCUMFERENCE]}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      </Svg>
      <Text style={[styles.label, { color: colors.text }]}>{Math.round(value)}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
  label: { fontSize: 20 },
});
