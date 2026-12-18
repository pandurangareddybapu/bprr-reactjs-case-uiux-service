import type { SlaState } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useCases, useDashboardSummary } from '@cm/query';
import { CaseCard, EmptyState, KpiCard, PageHeader, ResponsiveGrid, SectionCard } from '@cm/ui-web';
import { Box, Tab, Tabs } from '@mui/material';
import { useState } from 'react';
import { paths } from '../../../app/router/paths';
import { QueryState } from '../../../components/QueryState';

export function SlaMonitorPage() {
  const t = useT();
  const [state, setState] = useState<SlaState>('BREACHED');
  const summary = useDashboardSummary();
  const cases = useCases({
    page: 0,
    size: 24,
    slaState: [state],
    status: ['NEW', 'IN_PROGRESS', 'ESCALATED', 'PENDING_CUSTOMER'],
    sort: { field: 'dueAt', direction: 'asc' },
  });
  return (
    <>
      <PageHeader
        title={t('sla.title')}
        subtitle={t('sla.subtitle')}
        documentTitle={`${t('sla.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('sla.title') },
        ]}
      />
      <Box sx={{ display: 'grid', gap: 4 }}>
        <ResponsiveGrid min={220}>
          <KpiCard
            label={t('dashboard.slaBreached')}
            emphasis="danger"
            value={summary.data?.slaBreached.value ?? '—'}
            loading={summary.isPending}
          />
          <KpiCard
            label={t('dashboard.slaAtRisk')}
            emphasis="warning"
            value={summary.data?.slaAtRisk.value ?? '—'}
            loading={summary.isPending}
          />
          <KpiCard
            label={t('dashboard.openCases')}
            value={summary.data?.openCases.value ?? '—'}
            loading={summary.isPending}
          />
        </ResponsiveGrid>
        <SectionCard>
          <Tabs
            value={state}
            onChange={(_, v) => setState(v)}
            aria-label={t('sla.title')}
            sx={{ mb: 3 }}
          >
            <Tab value="BREACHED" label={t('sla.breached')} />
            <Tab value="AT_RISK" label={t('sla.atRisk')} />
            <Tab value="PAUSED" label={t('sla.paused')} />
            <Tab value="ON_TRACK" label={t('sla.onTrack')} />
          </Tabs>
          <QueryState query={cases}>
            {(page) =>
              page.content.length ? (
                <ResponsiveGrid min={300}>
                  {page.content.map((c) => (
                    <CaseCard key={c.id} item={c} href={paths.case(c.id)} />
                  ))}
                </ResponsiveGrid>
              ) : (
                <EmptyState dense title={t('cases.emptyTitle')} />
              )
            }
          </QueryState>
        </SectionCard>
      </Box>
    </>
  );
}
