import {
  CASE_CATEGORIES,
  CASE_STATUSES,
  PRIORITIES,
  SLA_STATES,
  countActiveFilters,
  type CaseSearchCriteria,
} from '@cm/domain';
import { useT } from '@cm/localization/react';
import { FilterBar, MultiSelect, SearchBar, type ActiveFilterChip } from '@cm/ui-web';
import { FormControlLabel, Switch } from '@mui/material';
import type { ReactNode } from 'react';

type ListKey = 'status' | 'priority' | 'category' | 'slaState';

export function CaseFilters({
  criteria,
  onChange,
  onReset,
  actions,
}: {
  criteria: CaseSearchCriteria;
  onChange: (patch: Partial<CaseSearchCriteria>) => void;
  onReset: () => void;
  actions?: ReactNode;
}) {
  const t = useT();
  const enumLabel = (key: ListKey, v: string) =>
    key === 'status'
      ? t(`enums.caseStatus.${v as 'NEW'}`)
      : key === 'priority'
        ? t(`enums.priority.${v as 'LOW'}`)
        : key === 'category'
          ? t(`enums.category.${v as 'BILLING'}`)
          : t(`enums.slaState.${v as 'AT_RISK'}`);
  const fieldLabel: Record<ListKey, string> = {
    status: t('cases.status'),
    priority: t('cases.priority'),
    category: t('cases.category'),
    slaState: t('cases.sla'),
  };
  const values: Record<ListKey, readonly string[]> = {
    status: CASE_STATUSES,
    priority: PRIORITIES,
    category: CASE_CATEGORIES,
    slaState: SLA_STATES,
  };

  const chips: ActiveFilterChip[] = [
    ...(criteria.q
      ? [{ key: 'q', label: `"${criteria.q}"`, onRemove: () => onChange({ q: undefined }) }]
      : []),
    ...(['status', 'priority', 'category', 'slaState'] as const).flatMap((key) =>
      (criteria[key] ?? []).map((v: string) => ({
        key: `${key}-${v}`,
        label: `${fieldLabel[key]}: ${enumLabel(key, v)}`,
        onRemove: () =>
          onChange({
            [key]: (criteria[key] as string[]).filter((x) => x !== v),
          } as Partial<CaseSearchCriteria>),
      })),
    ),
    ...(criteria.unassigned
      ? [
          {
            key: 'unassigned',
            label: t('cases.unassigned'),
            onRemove: () => onChange({ unassigned: undefined }),
          },
        ]
      : []),
  ];

  return (
    <FilterBar
      search={
        <SearchBar
          value={criteria.q ?? ''}
          onChange={(q) => onChange({ q: q || undefined })}
          placeholder={t('cases.searchPlaceholder')}
          clearLabel={t('app.clear')}
        />
      }
      chips={chips}
      onClearAll={countActiveFilters(criteria) ? onReset : undefined}
      actions={actions}
      filters={
        <>
          {(['status', 'priority', 'category', 'slaState'] as const).map((key) => (
            <MultiSelect
              key={key}
              label={fieldLabel[key]}
              value={(criteria[key] ?? []) as string[]}
              options={values[key].map((v) => ({ value: v, label: enumLabel(key, v) }))}
              onChange={(next) =>
                onChange({ [key]: next.length ? next : undefined } as Partial<CaseSearchCriteria>)
              }
            />
          ))}
          <FormControlLabel
            control={
              <Switch
                checked={!!criteria.unassigned}
                onChange={(e) => onChange({ unassigned: e.target.checked || undefined })}
              />
            }
            label={t('cases.unassigned')}
          />
        </>
      }
    />
  );
}
