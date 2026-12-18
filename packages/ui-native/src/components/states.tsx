import { spacing } from '@cm/design-tokens';
import { useT } from '@cm/localization/react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { NativeIcon } from '../theme/icons';
import { useTokens } from '../theme/ThemeProvider';

export function EmptyState({
  title,
  description,
  icon = 'documents',
}: {
  title: string;
  description?: string;
  icon?: string;
}) {
  const tokens = useTokens();
  return (
    <View style={styles.center} accessibilityRole="summary">
      <View style={[styles.iconWrap, { backgroundColor: tokens.colors.surfaceVariant }]}>
        <NativeIcon name={icon} color={tokens.colors.textSecondary} />
      </View>
      <Text variant="titleMedium" style={styles.text}>
        {title}
      </Text>
      {description && (
        <Text variant="bodyMedium" style={[styles.text, { color: tokens.colors.textSecondary }]}>
          {description}
        </Text>
      )}
    </View>
  );
}

export function ErrorState({
  messageKey = 'errors.generic',
  reference,
  onRetry,
}: {
  messageKey?: string;
  reference?: string;
  onRetry?: () => void;
}) {
  const t = useT();
  const tokens = useTokens();
  return (
    <View style={styles.center} accessibilityRole="alert">
      <NativeIcon name="alert-circle" color={tokens.colors.danger} size={32} />
      <Text variant="titleMedium" style={styles.text}>
        {t(messageKey as Parameters<typeof t>[0])}
      </Text>
      {reference && (
        <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }} selectable>
          {t('errors.reference', { id: reference })}
        </Text>
      )}
      {onRetry && (
        <Button
          mode="outlined"
          onPress={onRetry}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          {t('app.retry')}
        </Button>
      )}
    </View>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const t = useT();
  return (
    <View
      style={styles.center}
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? t('app.loading')}
    >
      <ActivityIndicator />
      <Text variant="bodySmall">{label ?? t('app.loading')}</Text>
    </View>
  );
}

export function OfflineBanner({ visible }: { visible: boolean }) {
  const t = useT();
  const tokens = useTokens();
  if (!visible) return null;
  return (
    <View
      style={[styles.offline, { backgroundColor: tokens.tones.warning.bg }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <NativeIcon name="offline" size={16} color={tokens.tones.warning.fg} />
      <Text variant="bodySmall" style={{ color: tokens.tones.warning.fg, flex: 1 }}>
        {t('app.offline')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.md },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { textAlign: 'center' },
  offline: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
