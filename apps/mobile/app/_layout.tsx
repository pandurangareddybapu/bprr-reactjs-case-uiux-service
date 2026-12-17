import { selectAuthStatus, useAppSelector, createAppStore, type AppStore } from '@cm/state';
import { useT } from '@cm/localization/react';
import { useTokens } from '@cm/ui-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { BiometricGate } from '../src/components/BiometricGate';
import { ConnectivityBanner } from '../src/components/ConnectivityBanner';
import { useNotificationDeepLinks } from '../src/platform/notifications';
import { createMobileServices } from '../src/services/api';
import { MobileProviders } from '../src/services/MobileProviders';
import { mobilePersistence } from '../src/services/persistence';
import type { PersistedState } from '@cm/state';

const services = createMobileServices();

function RootNavigator() {
  const t = useT();
  const tokens = useTokens();
  const status = useAppSelector(selectAuthStatus);
  const authed = status === 'authenticated' || status === 'expired';
  useNotificationDeepLinks();

  if (status === 'unknown') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.background,
        }}
      >
        <ActivityIndicator accessibilityLabel={t('app.loading')} />
      </View>
    );
  }
  return (
    <BiometricGate>
      <StatusBar style={tokens.name === 'dark' ? 'light' : 'dark'} />
      <ConnectivityBanner />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.colors.surface },
          headerTintColor: tokens.colors.text,
          contentStyle: { backgroundColor: tokens.colors.background },
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Protected guard={authed}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="cases/[id]" options={{ title: t('cases.overview') }} />
          <Stack.Screen
            name="cases/new"
            options={{ title: t('cases.createTitle'), presentation: 'modal' }}
          />
          <Stack.Screen name="customers/[id]" options={{ title: t('customers.profile') }} />
        </Stack.Protected>
        <Stack.Protected guard={!authed}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </BiometricGate>
  );
}

export default function RootLayout() {
  const [store, setStore] = useState<AppStore | null>(null);
  useEffect(() => {
    void Promise.resolve(mobilePersistence.load()).then((preloaded) =>
      setStore(
        createAppStore({
          preloaded: preloaded as PersistedState | null,
          persistence: mobilePersistence,
        }),
      ),
    );
  }, []);
  if (!store) return null; // native splash stays visible until preferences load
  return (
    <MobileProviders store={store} services={services}>
      <RootNavigator />
    </MobileProviders>
  );
}
