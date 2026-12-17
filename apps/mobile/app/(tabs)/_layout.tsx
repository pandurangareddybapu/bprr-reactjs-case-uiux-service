import { useT } from '@cm/localization/react';
import { useNotifications } from '@cm/query';
import { NativeIcon, useTokens } from '@cm/ui-native';
import { router, Tabs } from 'expo-router';
import { IconButton } from 'react-native-paper';
import { PERMISSIONS } from '@cm/auth-core';
import { useAuth } from '../../src/services/AuthProvider';

/** Bottom tabs: the primary native navigation pattern (stack screens push on top). */
export default function TabsLayout() {
  const t = useT();
  const tokens = useTokens();
  const { can } = useAuth();
  const { data = [] } = useNotifications();
  const unread = data.filter((n) => !n.read).length;
  const icon = (name: string) =>
    function TabIcon({ color, size }: { color: unknown; size: number }) {
      return <NativeIcon name={name} color={String(color)} size={size} />;
    };
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tokens.colors.primary,
        tabBarInactiveTintColor: tokens.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: tokens.colors.surface,
          borderTopColor: tokens.colors.border,
        },
        headerStyle: { backgroundColor: tokens.colors.surface },
        headerTintColor: tokens.colors.text,
        sceneStyle: { backgroundColor: tokens.colors.background },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t('nav.dashboard'),
          tabBarIcon: icon('dashboard'),
          headerRight: () =>
            can(PERMISSIONS.caseCreate) ? (
              <IconButton
                icon="plus"
                accessibilityLabel={t('cases.newCase')}
                onPress={() => router.push('/cases/new')}
              />
            ) : null,
        }}
      />
      <Tabs.Screen
        name="work-queue"
        options={{ title: t('nav.workQueue'), tabBarIcon: icon('workQueue') }}
      />
      <Tabs.Screen name="search" options={{ title: t('nav.search'), tabBarIcon: icon('search') }} />
      <Tabs.Screen
        name="notifications"
        options={{
          title: t('nav.notifications'),
          tabBarIcon: icon('notifications'),
          tabBarBadge: unread || undefined,
          tabBarAccessibilityLabel: `${t('nav.notifications')}, ${t('notifications.unread', { count: unread })}`,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t('nav.profile'), tabBarIcon: icon('profile') }}
      />
    </Tabs>
  );
}
