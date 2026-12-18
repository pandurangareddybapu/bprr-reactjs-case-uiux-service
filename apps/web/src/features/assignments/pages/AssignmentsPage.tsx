import { useT } from '@cm/localization/react';
import { useCases, useTeams } from '@cm/query';
import { CaseCard, EmptyState, PageHeader, ResponsiveGrid, SectionCard } from '@cm/ui-web';
import { Box, LinearProgress, Paper, Typography } from '@mui/material';
import { paths } from '../../../app/router/paths';
import { QueryState } from '../../../components/QueryState';

export function AssignmentsPage() {
  const t = useT();
  const teams = useTeams();
  const unassigned = useCases({
    page: 0,
    size: 12,
    unassigned: true,
    status: ['NEW', 'IN_PROGRESS', 'ESCALATED', 'PENDING_CUSTOMER'],
    sort: { field: 'dueAt', direction: 'asc' },
  });
  return (
    <>
      <PageHeader
        title={t('assignments.title')}
        subtitle={t('assignments.subtitle')}
        documentTitle={`${t('assignments.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('assignments.title') },
        ]}
      />
      <Box sx={{ display: 'grid', gap: 4 }}>
        <SectionCard title={t('assignments.workload')}>
          <QueryState query={teams}>
            {(list) => (
              <ResponsiveGrid min={240}>
                {list.map((team) => {
                  const load = team.capacity ? Math.min(1, team.openCases / team.capacity) : 0;
                  return (
                    <Paper key={team.id} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                      <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
                        {team.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {t('assignments.openCount', { count: team.openCases })} ·{' '}
                        {t('cases.unassigned')}: {team.unassigned}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={load * 100}
                        color={load > 0.9 ? 'error' : load > 0.7 ? 'warning' : 'primary'}
                        sx={{ mt: 2, height: 8, borderRadius: 4 }}
                        aria-label={`${t('assignments.capacity')} ${team.name}`}
                      />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {t('assignments.capacity')}: {team.openCases}/{team.capacity}
                      </Typography>
                    </Paper>
                  );
                })}
              </ResponsiveGrid>
            )}
          </QueryState>
        </SectionCard>
        <SectionCard title={t('assignments.unassigned')}>
          <QueryState query={unassigned}>
            {(page) =>
              page.content.length ? (
                <ResponsiveGrid min={300}>
                  {page.content.map((c) => (
                    <CaseCard key={c.id} item={c} href={paths.case(c.id)} />
                  ))}
                </ResponsiveGrid>
              ) : (
                <EmptyState dense title={t('workQueue.emptyTitle')} />
              )
            }
          </QueryState>
        </SectionCard>
      </Box>
    </>
  );
}
