import { spacing } from '@cm/design-tokens';
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { Card, Divider, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTokens } from '../theme/ThemeProvider';

export interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  padded?: boolean;
  /** Applies bottom safe-area inset (screens without a tab bar). */
  safeBottom?: boolean;
}

/** Root container for every screen: background token, padding, pull-to-refresh. */
export function Screen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  padded = true,
  safeBottom,
}: ScreenProps) {
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const style: ViewStyle = {
    padding: padded ? spacing.lg : 0,
    gap: spacing.lg,
    paddingBottom: (padded ? spacing.lg : 0) + (safeBottom ? insets.bottom : 0),
  };
  if (!scroll)
    return (
      <View style={[{ flex: 1, backgroundColor: tokens.colors.background }, style]}>
        {children}
      </View>
    );
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
      contentContainerStyle={style}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tokens.colors.primary}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function SectionCard({
  title,
  right,
  children,
  flush,
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <Card mode="outlined" style={styles.card}>
      {title && (
        <View style={styles.cardHeader}>
          <Text variant="titleMedium" accessibilityRole="header">
            {title}
          </Text>
          {right}
        </View>
      )}
      <View style={flush ? undefined : styles.cardBody}>{children}</View>
    </Card>
  );
}

export function KeyValueRow({
  label,
  value,
  last,
}: {
  label: string;
  value: ReactNode;
  last?: boolean;
}) {
  const tokens = useTokens();
  return (
    <>
      <View
        style={styles.kv}
        accessible
        accessibilityLabel={
          typeof value === 'string' || typeof value === 'number' ? `${label}: ${value}` : undefined
        }
      >
        <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary, flex: 1 }}>
          {label}
        </Text>
        <View style={{ flex: 1.4, alignItems: 'flex-end' }}>
          {typeof value === 'string' || typeof value === 'number' ? (
            <Text variant="bodyMedium" style={{ textAlign: 'right' }}>
              {value}
            </Text>
          ) : (
            value
          )}
        </View>
      </View>
      {!last && <Divider />}
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  cardBody: { padding: spacing.lg, gap: spacing.md },
  kv: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
    minHeight: 44,
  },
});
