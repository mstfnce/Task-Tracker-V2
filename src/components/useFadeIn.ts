import { useLayoutEffect, useState } from 'react';
import { Animated } from 'react-native';

// Anahtar değişince içerik hafifçe belirerek gelir.
export function useFadeIn(key: string | number | undefined) {
  const [opacity] = useState(() => new Animated.Value(1));

  useLayoutEffect(() => {
    opacity.setValue(0.2);
    Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [key, opacity]);

  return opacity;
}
