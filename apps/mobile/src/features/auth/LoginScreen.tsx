import { normalizeError } from '@cm/api-client';
import { spacing } from '@cm/design-tokens';
import { useT } from '@cm/localization/react';
import { FormTextField, useTokens } from '@cm/ui-native';
import { loginSchema, type LoginForm } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text } from 'react-native-paper';
import { config } from '../../services/config';
import { useAuth } from '../../services/AuthProvider';

export function LoginScreen() {
  const t = useT();
  const tokens = useTokens();
  const { signIn, adapter } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  const sso = adapter.kind === 'oidc-native';

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      await signIn(values);
    } catch (e) {
      const err = normalizeError(e);
      setError(
        err.kind === 'unauthorized'
          ? t('auth.invalidCredentials')
          : t(err.messageKey as Parameters<typeof t>[0]),
      );
    }
  });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View
          style={[styles.logo, { backgroundColor: tokens.colors.primary }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text style={{ color: tokens.colors.onPrimary, fontWeight: '700' }}>CM</Text>
        </View>
        <Text variant="headlineSmall" accessibilityRole="header">
          {t('auth.welcome')}
        </Text>
        <Text variant="bodyMedium" style={{ color: tokens.colors.textSecondary }}>
          {t('auth.subtitle')}
        </Text>
        {!sso && (
          <View style={{ gap: spacing.xs }}>
            <FormTextField
              control={control}
              name="username"
              label={t('auth.username')}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              testID="login-username"
            />
            <FormTextField
              control={control}
              name="password"
              label={t('auth.password')}
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
              testID="login-password"
            />
          </View>
        )}
        {error && (
          <HelperText type="error" visible accessibilityLiveRegion="assertive">
            {error}
          </HelperText>
        )}
        <Button
          mode="contained"
          onPress={() =>
            void (sso ? signIn().catch(() => setError(t('errors.generic'))) : submit())
          }
          loading={formState.isSubmitting}
          disabled={formState.isSubmitting}
          contentStyle={{ minHeight: 48 }}
          testID="login-submit"
        >
          {formState.isSubmitting ? t('auth.signingIn') : t('auth.signIn')}
        </Button>
        <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }}>
          {config.apiMode === 'mock' ? t('auth.demoAccounts') : t('auth.ssoHint')}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  logo: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
