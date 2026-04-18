import { Tabs } from 'expo-router';
import { COLORS } from '../../src/utils/format';
import { Text } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.brand,
        tabBarInactiveTintColor: COLORS.textTer,
        tabBarStyle: { backgroundColor: COLORS.card, borderTopColor: COLORS.border, paddingBottom: 28 },
        headerStyle: { backgroundColor: COLORS.card },
        headerTintColor: COLORS.text,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700', fontSize: 24 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>⊞</Text> }} />
      <Tabs.Screen name="stats" options={{ title: 'Stats', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📊</Text> }} />
      <Tabs.Screen name="dishes" options={{ title: 'Dishes', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🍽</Text> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>👤</Text> }} />
    </Tabs>
  );
}
