import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@cm/query';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

/** Wires TanStack Query to native connectivity + app foreground state. */
export function setupQueryPlatformBindings(onOnlineChange: (online: boolean) => void) {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      const online = state.isConnected !== false && state.isInternetReachable !== false;
      setOnline(online);
      onOnlineChange(online);
    }),
  );
}

export function useAppStateFocus() {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => {
      if (Platform.OS !== 'web') focusManager.setFocused(status === 'active');
    });
    return () => sub.remove();
  }, []);
}
