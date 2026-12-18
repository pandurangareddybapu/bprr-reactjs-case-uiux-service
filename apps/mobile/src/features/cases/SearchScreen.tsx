import { spacing } from '@cm/design-tokens';
import { PRIORITIES, type Priority } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { SearchBar } from '@cm/ui-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Chip, SegmentedButtons } from 'react-native-paper';
import { CustomerSearchList } from '../customers';
import { CaseListView } from './CaseListView';

/** One search tab for cases and customers; filters are chips (touch-first). */
export function SearchScreen() {
  const t = useT();
  const [mode, setMode] = useState<'cases' | 'customers'>('cases');
  const [q, setQ] = useState('');
  const [priority, setPriority] = useState<Priority[]>([]);
  const header = (
    <View style={{ gap: spacing.md, marginBottom: spacing.sm }}>
      <SegmentedButtons
        value={mode}
        onValueChange={(v) => setMode(v as 'cases')}
        buttons={[
          { value: 'cases', label: t('nav.cases') },
          { value: 'customers', label: t('nav.customers') },
        ]}
      />
      <SearchBar
        value={q}
        onChange={setQ}
        placeholder={
          mode === 'cases' ? t('cases.searchPlaceholder') : t('customers.searchPlaceholder')
        }
      />
      {mode === 'cases' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.xs }}
        >
          {[...PRIORITIES].reverse().map((p) => {
            const selected = priority.includes(p);
            return (
              <Chip
                key={p}
                selected={selected}
                showSelectedOverlay
                onPress={() =>
                  setPriority((cur) => (selected ? cur.filter((x) => x !== p) : [...cur, p]))
                }
                accessibilityState={{ selected }}
              >
                {t(`enums.priority.${p}`)}
              </Chip>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
  return mode === 'cases' ? (
    <CaseListView
      criteria={{
        q: q || undefined,
        priority: priority.length ? priority : undefined,
        size: 20,
        sort: { field: 'updatedAt', direction: 'desc' },
      }}
      header={header}
    />
  ) : (
    <CustomerSearchList q={q} header={header} />
  );
}
