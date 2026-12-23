import { Tabs } from 'expo-router/js-tabs';

import { BottomBar } from '../../components/BottomBar';
import { useSettings } from '../../context/SettingsContext';

export default function TabsLayout() {
  const { colors } = useSettings();
  return (
    <Tabs
      tabBar={(props) => <BottomBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade', sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="notes" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
