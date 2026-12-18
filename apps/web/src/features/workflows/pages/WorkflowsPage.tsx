import {
  CASE_STATUS_META,
  CASE_STATUSES,
  CASE_TRANSITIONS,
  PRIORITIES,
  PRIORITY_META,
  TRANSITIONS_REQUIRING_COMMENT,
} from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useDashboardSummary } from '@cm/query';
import { PageHeader, ResponsiveGrid, SectionCard, StatusBadge, ToneBadge } from '@cm/ui-web';
import {
  Box,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { ArrowRight } from 'lucide-react';
import { paths } from '../../../app/router/paths';

/** Read-only view of the shared workflow definition and SLA policy (same rules as mobile). */
export function WorkflowsPage() {
  const t = useT();
  const { data } = useDashboardSummary();
  const counts = new Map(data?.byStatus.map((s) => [s.key, s.count]));
  return (
    <>
      <PageHeader
        title={t('workflows.title')}
        subtitle={t('workflows.subtitle')}
        documentTitle={`${t('workflows.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('workflows.title') },
        ]}
      />
      <Box sx={{ display: 'grid', gap: 4 }}>
        <SectionCard title={t('workflows.allowedTransitions')}>
          <ResponsiveGrid min={260}>
            {CASE_STATUSES.map((s) => (
              <Paper key={s} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
                >
                  <StatusBadge status={s} size="medium" />
                  {counts.has(s) && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {t('workflows.casesInState', { count: counts.get(s) ?? 0 })}
                    </Typography>
                  )}
                </Stack>
                {CASE_STATUS_META[s].terminal ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('workflows.terminal')}
                  </Typography>
                ) : (
                  <Stack component="ul" sx={{ listStyle: 'none', p: 0, m: 0, gap: 1 }}>
                    {CASE_TRANSITIONS[s].map((to) => (
                      <Box
                        component="li"
                        key={to}
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <ArrowRight size={14} aria-hidden />
                        <Typography variant="body2">
                          {t(`enums.caseStatus.${to}`)}
                          {TRANSITIONS_REQUIRING_COMMENT.has(to)
                            ? ` · ${t('cases.transitionComment')}`
                            : ''}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Paper>
            ))}
          </ResponsiveGrid>
        </SectionCard>
        <SectionCard title={t('sla.policy')} flush>
          <Table aria-label={t('sla.policy')}>
            <TableHead>
              <TableRow>
                <TableCell scope="col">{t('cases.priority')}</TableCell>
                <TableCell scope="col">{t('cases.sla')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[...PRIORITIES].reverse().map((p) => (
                <TableRow key={p}>
                  <TableCell>
                    <ToneBadge tone={PRIORITY_META[p].tone} label={t(`enums.priority.${p}`)} />
                  </TableCell>
                  <TableCell>
                    {t('sla.targetHours', { hours: PRIORITY_META[p].slaHours })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      </Box>
    </>
  );
}
