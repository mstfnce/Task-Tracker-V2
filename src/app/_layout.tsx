import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { SettingsProvider, useSettings } from '../context/SettingsContext';
import { DATABASE_NAME, initDatabase } from '../db/schema';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase}>
      <SettingsProvider>
        <Screens />
      </SettingsProvider>
    </SQLiteProvider>
  );
}

function Screens() {
  const { colors, isDark } = useSettings();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom', contentStyle: { backgroundColor: colors.background } }} />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </View>
  );
}
