import { localeNames, SUPPORTED_LOCALES } from '@cm/localization';
import { useT } from '@cm/localization/react';
import {
  preferencesActions,
  selectPreferences,
  selectRecentCases,
  useAppDispatch,
  useAppSelector,
} from '@cm/state';
import { KeyValueRow, ListRow, Screen, SectionCard } from '@cm/ui-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, SegmentedButtons, Switch, Text } from 'react-native-paper';
import { openCase } from '../../navigation/routes';
import { biometricsAvailable } from '../../platform/biometrics';
import { registerForPushNotifications } from '../../platform/notifications';
import { useAuth } from '../../services/AuthProvider';
import { config } from '../../services/config';

export function ProfileScreen() {
  const t = useT();
  const dispatch = useAppDispatch();
  const { user, signOut } = useAuth();
  const prefs = useAppSelector(selectPreferences);
  const recent = useAppSelector(selectRecentCases);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [push, setPush] = useState<'idle' | 'on' | 'denied'>('idle');
  useEffect(() => void biometricsAvailable().then(setBioAvailable), []);

  return (
    <Screen>
      <SectionCard title={user?.displayName}>
        <KeyValueRow label={t('customers.email')} value={user?.email ?? ''} />
        <KeyValueRow
          label={t('admin.roles')}
          value={user?.roles.map((r) => t(`enums.role.${r}`)).join(', ') ?? ''}
        />
        <KeyValueRow
          label={t('admin.teams')}
          value={user?.teams.map((x) => x.name).join(', ') ?? ''}
          last
        />
      </SectionCard>

      <SectionCard title={t('settings.appearance')}>
        <Text variant="labelLarge">{t('settings.theme')}</Text>
        <SegmentedButtons
          value={prefs.colorMode}
          onValueChange={(v) => dispatch(preferencesActions.setColorMode(v as 'light'))}
          buttons={[
            { value: 'light', label: t('settings.light') },
            { value: 'system', label: t('settings.system') },
            { value: 'dark', label: t('settings.dark') },
          ]}
        />
        <Text variant="labelLarge">{t('settings.language')}</Text>
        <SegmentedButtons
          value={prefs.locale}
          onValueChange={(v) => dispatch(preferencesActions.setLocale(v as 'en'))}
          buttons={SUPPORTED_LOCALES.map((l) => ({ value: l, label: localeNames[l] }))}
        />
      </SectionCard>

      <SectionCard title={t('settings.security')}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 48,
          }}
        >
          <Text style={{ flex: 1 }}>
            {bioAvailable ? t('settings.biometricLock') : t('settings.biometricUnavailable')}
          </Text>
          <Switch
            value={prefs.biometricLock}
            disabled={!bioAvailable}
            onValueChange={(v) => {
              dispatch(preferencesActions.setBiometricLock(v));
            }}
            accessibilityLabel={t('settings.biometricLock')}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 48,
          }}
        >
          <Text style={{ flex: 1 }}>{t('settings.pushNotifications')}</Text>
          <Switch
            value={push === 'on'}
            onValueChange={(v) => {
              if (v)
                void registerForPushNotifications().then((token) =>
                  setPush(token ? 'on' : 'denied'),
                );
            }}
            accessibilityLabel={t('settings.pushNotifications')}
          />
        </View>
      </SectionCard>

      {recent.length > 0 && (
        <SectionCard title={t('cases.recentlyViewed')} flush>
          {recent.map((r) => (
            <ListRow
              key={r.id}
              title={r.caseNumber}
              subtitle={r.title}
              onPress={() => openCase(r.id)}
            />
          ))}
        </SectionCard>
      )}

      <Text variant="bodySmall" style={{ textAlign: 'center' }}>
        {t('settings.version', { version: config.version })} · API: {config.apiMode}
      </Text>
      <Button
        mode="outlined"
        icon="logout"
        onPress={() => void signOut()}
        contentStyle={{ minHeight: 48 }}
        testID="sign-out"
      >
        {t('auth.signOut')}
      </Button>
    </Screen>
  );
}
