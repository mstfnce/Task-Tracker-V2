import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSettings, useThemedStyles } from '../context/SettingsContext';
import type { Colors } from '../theme/colors';

type Props = {
  expanded: boolean;
  onDetails: () => void;
  children: ReactNode;
};

// Dokunulan satır büyür ve altında detay bağlantısı çıkar.
export function ExpandableRow({ expanded, onDetails, children }: Props) {
  const styles = useThemedStyles(createStyles);
  const { t } = useSettings();

  return (
    <View style={expanded && styles.card}>
      {children}
      {expanded && (
        <Pressable style={styles.link} onPress={onDetails} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.text}>{t('seeDetails')} ›</Text>
        </Pressable>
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
    link: { minHeight: 36, alignSelf: 'flex-start', justifyContent: 'center' },
    text: { fontSize: 14, fontWeight: '600', textDecorationLine: 'underline', color: colors.text },
  });
