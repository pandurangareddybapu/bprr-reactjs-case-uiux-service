import { I18nProvider } from '@cm/localization/react';
import {
  ApiProvider,
  createQueryClient,
  QueryClientProvider,
  useLiveInvalidation,
} from '@cm/query';
import {
  resolveColorMode,
  selectColorModePreference,
  selectLocale,
  sessionActions,
  StoreProvider,
  useAppSelector,
  type AppStore,
} from '@cm/state';
import { CmNativeThemeProvider } from '@cm/ui-native';
import { useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { setupQueryPlatformBindings, useAppStateFocus } from '../platform/network';
import type { MobileServices } from './api';
import { MobileAuthProvider } from './AuthProvider';

function Themed({ children }: { children: ReactNode }) {
  const locale = useAppSelector(selectLocale);
  const preference = useAppSelector(selectColorModePreference);
  const scheme = useColorScheme();
  return (
    <I18nProvider locale={locale}>
      <CmNativeThemeProvider mode={resolveColorMode(preference, scheme)}>
        {children}
      </CmNativeThemeProvider>
    </I18nProvider>
  );
}

function PlatformBridges({ services }: { services: MobileServices }) {
  useAppStateFocus();
  useLiveInvalidation(services.live);
  return null;
}

export function MobileProviders({
  store,
  services,
  children,
}: {
  store: AppStore;
  services: MobileServices;
  children: ReactNode;
}) {
  const [queryClient] = useState(() => {
    setupQueryPlatformBindings((online) =>
      store.dispatch(sessionActions.connectivityChanged(online)),
    );
    return createQueryClient({
      onUnauthorized: () => {
        if (store.getState().session.status === 'authenticated')
          store.dispatch(sessionActions.sessionExpired());
      },
    });
  });
  return (
    <SafeAreaProvider>
      <StoreProvider store={store}>
        <Themed>
          <ApiProvider api={services.api}>
            <QueryClientProvider client={queryClient}>
              <PlatformBridges services={services} />
              <MobileAuthProvider adapter={services.auth}>{children}</MobileAuthProvider>
            </QueryClientProvider>
          </ApiProvider>
        </Themed>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
