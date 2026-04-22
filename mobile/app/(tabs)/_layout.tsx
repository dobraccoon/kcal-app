import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useColors } from '../../src/hooks/useColors';
import { IconHome, IconChart, IconDish, IconUser } from '../../src/components/Icons';

export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.brand,
        tabBarInactiveTintColor: c.textTer,
        tabBarStyle: {
          backgroundColor: c.card,
          borderTopColor: c.border,
          borderTopWidth: 1,
          paddingBottom: 28,
          paddingTop: 8,
          height: 80,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        headerStyle: { backgroundColor: c.card },
        headerTintColor: c.text,
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700', fontSize: 20 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.dashboard'),
          tabBarIcon: ({ color }) => <IconHome color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t('nav.statistics'),
          tabBarIcon: ({ color }) => <IconChart color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="dishes"
        options={{
          title: t('nav.dishes'),
          tabBarIcon: ({ color }) => <IconDish color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('nav.profile'),
          tabBarIcon: ({ color }) => <IconUser color={color} size={22} />,
        }}
      />
    </Tabs>
  );
}
