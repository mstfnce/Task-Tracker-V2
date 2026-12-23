import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useSettings } from '../context/SettingsContext';

const SIZE = 196;
const WIDTH = 12;
const RADIUS = (SIZE - WIDTH) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Uzun sayılar (ör. 120000/250000) dairenin içine sığsın.
const valueSize = (value: string) => (value.length <= 4 ? 52 : value.length <= 6 ? 42 : value.length <= 9 ? 30 : 22);

type Props = { percent: number; value: string; hint: string; label: string; onPress: () => void };

export function Dial({ percent, value, hint, label, onPress }: Props) {
  const { colors } = useSettings();
  const [progress] = useState(() => new Animated.Value(percent));

  useEffect(() => {
    Animated.timing(progress, { toValue: percent, duration: 450, useNativeDriver: false }).start();
  }, [percent, progress]);

  const offset = progress.interpolate({ inputRange: [0, 100], outputRange: [LENGTH, 0] });
  return (
    <Pressable
      style={({ pressed }) => [styles.dial, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Svg width={SIZE} height={SIZE} style={styles.ring}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={colors.dialTrack} strokeWidth={WIDTH} fill="none" />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.ring}
          strokeWidth={WIDTH}
          fill="none"
          strokeDasharray={`${LENGTH} ${LENGTH}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      <View style={[styles.face, { backgroundColor: colors.dial }]}>
        <Text style={[styles.value, { color: colors.onDial, fontSize: valueSize(value) }]} numberOfLines={1}>
          {value}
        </Text>
        <Text style={[styles.hint, { color: colors.onDial }]}>{hint}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dial: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.95 }] },
  ring: { position: 'absolute' },
  face: {
    width: SIZE - 2 * WIDTH - 10,
    height: SIZE - 2 * WIDTH - 10,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  value: { fontWeight: '800' },
  hint: { fontSize: 14, textAlign: 'center' },
});
