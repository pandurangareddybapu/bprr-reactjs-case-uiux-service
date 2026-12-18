import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

/**
 * Requests permission and returns the native FCM/APNs device token. Uses the
 * device token directly (not Expo's hosted push service), so the backend can
 * deliver notifications without any paid/hosted dependency.
 */
export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('cases', {
      name: 'Case updates',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;
  try {
    return (await Notifications.getDevicePushTokenAsync()).data as string;
  } catch {
    return null; // simulators / emulators without push support
  }
}

/** Notification taps deep-link into the case (payload carries ids only — no PII). */
export function useNotificationDeepLinks() {
  useEffect(() => {
    const open = (data: Record<string, unknown> | undefined) => {
      const caseId = typeof data?.caseId === 'string' ? data.caseId : null;
      if (caseId && /^[\w-]{1,64}$/.test(caseId))
        router.push({ pathname: '/cases/[id]', params: { id: caseId } });
    };
    const last = Notifications.getLastNotificationResponse();
    if (last) open(last.notification.request.content.data);
    const sub = Notifications.addNotificationResponseReceivedListener((r) =>
      open(r.notification.request.content.data),
    );
    return () => sub.remove();
  }, []);
}
