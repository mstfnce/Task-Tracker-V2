import { View } from 'react-native';

import { useSettings } from '../context/SettingsContext';

export function ProgressBar({ percent, height = 4 }: { percent: number; height?: number }) {
  const { colors } = useSettings();
  return (
    <View style={{ height, borderRadius: height / 2, overflow: 'hidden', backgroundColor: colors.track }}>
      <View style={{ height: '100%', width: `${percent}%`, backgroundColor: percent >= 100 ? colors.success : colors.progress }} />
    </View>
  );
}
