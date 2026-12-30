import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

const LINK_HEIGHT = 34;

type Props = {
  expanded: boolean;
  pinned: boolean;
  onDetails: () => void;
  onPin: () => void;
  children: ReactNode;
};

// Dokunulan satırın altında detay ve sabitleme bağlantıları yumuşakça açılır.
// Sabitlenen satır sol kenardaki çizgiyle ayırt edilir.
export function ExpandableRow({ expanded, pinned, onDetails, onPin, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();
  const [progress] = useState(() => new Animated.Value(expanded ? 1 : 0));

  useEffect(() => {
    // Yükseklik de değiştiği için native sürücü kullanılamaz.
    Animated.timing(progress, { toValue: expanded ? 1 : 0, duration: 220, useNativeDriver: false }).start();
  }, [expanded, progress]);

  const height = progress.interpolate({ inputRange: [0, 1], outputRange: [0, LINK_HEIGHT] });

  return (
    <Animated.View style={[styles.row, pinned && styles.pinned]}>
      {children}
      <Animated.View
        style={[styles.slot, { height, opacity: progress }]}
        pointerEvents={expanded ? 'auto' : 'none'}
        accessibilityElementsHidden={!expanded}
        importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
      >
        <View style={styles.links}>
          <Pressable style={styles.link} onPress={onDetails} disabled={!expanded} accessibilityRole="button">
            <Text style={styles.text}>{t('seeDetails')} ›</Text>
          </Pressable>
          <Pressable style={styles.link} onPress={onPin} disabled={!expanded} accessibilityRole="button">
            <Text style={styles.text}>{t(pinned ? 'unpin' : 'pin')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { borderBottomWidth: 1, borderBottomColor: colors.border },
    slot: { overflow: 'hidden' },
    pinned: { borderLeftWidth: 3, borderLeftColor: colors.strong, paddingLeft: 8 },
    links: { flexDirection: 'row', gap: 24 },
    link: { height: LINK_HEIGHT, paddingRight: 4 },
    text: { fontSize: 14, fontWeight: '600', color: colors.strong },
  });
