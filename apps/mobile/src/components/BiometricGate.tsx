import { useT } from '@cm/localization/react';
import {
  selectLocked,
  selectPreferences,
  sessionActions,
  useAppDispatch,
  useAppSelector,
} from '@cm/state';
import { useTokens } from '@cm/ui-native';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { authenticateWithBiometrics } from '../platform/biometrics';
import { useAuth } from '../services/AuthProvider';

/**
 * Locks the UI when the app returns from background (if the user enabled it).
 * Content is hidden while locked so app-switcher snapshots do not show data.
 */
export function BiometricGate({ children }: { children: ReactNode }) {
  const t = useT();
  const tokens = useTokens();
  const dispatch = useAppDispatch();
  const { status } = useAuth();
  const { biometricLock } = useAppSelector(selectPreferences);
  const locked = useAppSelector(selectLocked);
  const lastState = useRef(AppState.currentState);

  const unlock = useCallback(async () => {
    if (await authenticateWithBiometrics(t('auth.biometricPrompt')))
      dispatch(sessionActions.lockChanged(false));
  }, [dispatch, t]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (
        biometricLock &&
        status === 'authenticated' &&
        lastState.current === 'active' &&
        next !== 'active'
      )
        dispatch(sessionActions.lockChanged(true));
      lastState.current = next;
    });
    return () => sub.remove();
  }, [biometricLock, status, dispatch]);

  useEffect(() => {
    if (locked) void unlock();
  }, [locked, unlock]);

  if (!locked || status !== 'authenticated') return <>{children}</>;
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.center,
        { backgroundColor: tokens.colors.background },
      ]}
    >
      <Text variant="titleLarge" accessibilityRole="header">
        {t('app.name')}
      </Text>
      <Button
        mode="contained"
        icon="lock"
        onPress={unlock}
        style={{ minHeight: 48, justifyContent: 'center' }}
      >
        {t('auth.biometricUnlock')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 24, padding: 32 },
});
