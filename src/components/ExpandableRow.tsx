import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

const LINK_HEIGHT = 34;

type Props = { expanded: boolean; onDetails: () => void; children: ReactNode };

// Dokunulan satırın altında küçük bir detay bağlantısı yumuşakça açılır.
export function ExpandableRow({ expanded, onDetails, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const [progress] = useState(() => new Animated.Value(expanded ? 1 : 0));

  useEffect(() => {
    // Yükseklik de değiştiği için native sürücü kullanılamaz.
    Animated.timing(progress, { toValue: expanded ? 1 : 0, duration: 220, useNativeDriver: false }).start();
  }, [expanded, progress]);

  const height = progress.interpolate({ inputRange: [0, 1], outputRange: [0, LINK_HEIGHT] });

  return (
    <Animated.View style={styles.row}>
      {children}
      <Animated.View
        style={[styles.slot, { height, opacity: progress }]}
        pointerEvents={expanded ? 'auto' : 'none'}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      >
        <Pressable style={styles.link} onPress={onDetails} disabled={!expanded} accessibilityRole="button">
          <Text style={styles.text}>{t('seeDetails')} ›</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { borderBottomWidth: 1, borderBottomColor: colors.border },
    slot: { overflow: 'hidden' },
    link: { height: LINK_HEIGHT, alignSelf: 'flex-start', paddingRight: 24 },
    text: { fontSize: 14, fontWeight: '600', color: colors.strong },
  });
