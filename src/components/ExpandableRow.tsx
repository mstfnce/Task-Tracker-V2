import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

type Props = {
  expanded: boolean;
  onDetails: () => void;
  onFocus?: () => void; // görevi üstteki daireye alır
  children: ReactNode;
};

// Dokunulan satır büyür ve altında düğmeleri çıkar.
export function ExpandableRow({ expanded, onDetails, onFocus, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();

  return (
    <View style={expanded && styles.card}>
      {children}
      {expanded && (
        <View style={styles.actions}>
          <Pressable style={[styles.button, styles.primary]} onPress={onDetails} accessibilityRole="button">
            <Text style={[styles.text, styles.primaryText]}>{t('seeDetails')} ›</Text>
          </Pressable>
          {onFocus && (
            <Pressable style={styles.button} onPress={onFocus} accessibilityRole="button">
              <Text style={styles.text}>{t('toTop')}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      marginVertical: 8,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.strong,
    },
    actions: { flexDirection: 'row', gap: 8, paddingVertical: 8 },
    button: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 24,
      backgroundColor: colors.soft,
    },
    primary: { backgroundColor: colors.accent },
    text: { fontSize: 16, fontWeight: 'bold', color: colors.text },
    primaryText: { color: colors.onAccent },
  });
