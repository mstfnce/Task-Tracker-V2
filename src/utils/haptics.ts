import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Titreşim yan etkidir; desteklemeyen cihazda hata verip kaydı bozmamalı.
export function vibrate() {
  if (Platform.OS === 'web') return;
  const feedback =
    Platform.OS === 'android'
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  feedback.catch(() => {});
}
