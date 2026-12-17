import type { CaseManagementApi, LiveUpdates } from '@cm/api-client';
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
import { CmThemeProvider, ToastProvider } from '@cm/ui-web';
import { useMediaQuery } from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';
import { AuthProvider } from './AuthProvider';

function ThemedI18n({ children }: { children: ReactNode }) {
  const locale = useAppSelector(selectLocale);
  const preference = useAppSelector(selectColorModePreference);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const mode = resolveColorMode(preference, systemDark ? 'dark' : 'light');
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <I18nProvider locale={locale}>
      <CmThemeProvider mode={mode}>{children}</CmThemeProvider>
    </I18nProvider>
  );
}

function LiveUpdatesBridge({ live }: { live: LiveUpdates }) {
  useLiveInvalidation(live);
  return null;
}

function ConnectivityBridge({ store }: { store: AppStore }) {
  useEffect(() => {
    const update = () => store.dispatch(sessionActions.connectivityChanged(navigator.onLine));
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, [store]);
  return null;
}

/** Composition root for all cross-cutting providers (order matters, outermost first). */
export function AppProviders({
  store,
  api,
  live,
  children,
}: {
  store: AppStore;
  api: CaseManagementApi;
  live: LiveUpdates;
  children: ReactNode;
}) {
  const [queryClient] = useState(() =>
    createQueryClient({
      onUnauthorized: () => {
        if (store.getState().session.status === 'authenticated')
          store.dispatch(sessionActions.sessionExpired());
      },
    }),
  );
  return (
    <StoreProvider store={store}>
      <ConnectivityBridge store={store} />
      <ThemedI18n>
        <ApiProvider api={api}>
          <QueryClientProvider client={queryClient}>
            <LiveUpdatesBridge live={live} />
            <ToastProvider>
              <AuthProvider>{children}</AuthProvider>
            </ToastProvider>
          </QueryClientProvider>
        </ApiProvider>
      </ThemedI18n>
    </StoreProvider>
  );
}
