import { CASE_STATUS_META, PRIORITY_META, type CaseStatus, type Priority } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { useDashboardSummary } from '@cm/query';
import { selectSelectedTeamId, useAppSelector, workspaceActions, useAppDispatch } from '@cm/state';
import {
  BreakdownBarChart,
  KpiCard,
  PageHeader,
  ResponsiveGrid,
  SectionCard,
  TrendIndicator,
  TrendLineChart,
  useTokenTheme,
} from '@cm/ui-web';
import { Box, Button, MenuItem, TextField } from '@mui/material';
import { AlarmClockOff, CheckCheck, Clock, Inbox, Plus, ThumbsUp, Timer } from 'lucide-react';
import { Link } from 'react-router';
import { Can, useAuth } from '../../../app/providers/AuthProvider';
import { paths } from '../../../app/router/paths';
import { QueryState } from '../../../components/QueryState';
import { AttentionList } from '../components/AttentionList';
import { PERMISSIONS } from '@cm/auth-core';

export function DashboardPage() {
  const t = useT();
  const f = useFormat();
  const tokens = useTokenTheme();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const teamId = useAppSelector(selectSelectedTeamId) ?? undefined;
  const summary = useDashboardSummary(teamId);
  const teamName =
    user?.teams.find((x) => x.id === teamId)?.name ??
    user?.teams.map((x) => x.name).join(', ') ??
    '';

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        documentTitle={`${t('dashboard.title')} · ${t('app.name')}`}
        subtitle={t('dashboard.subtitle', { team: teamName })}
        actions={
          <>
            <TextField
              select
              size="small"
              label={t('cases.team')}
              value={teamId ?? ''}
              onChange={(e) => dispatch(workspaceActions.selectTeam(e.target.value || null))}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="">{t('app.viewAll')}</MenuItem>
              {user?.teams.map((team) => (
                <MenuItem key={team.id} value={team.id}>
                  {team.name}
                </MenuItem>
              ))}
            </TextField>
            <Can permission={PERMISSIONS.caseCreate}>
              <Button
                component={Link}
                to={paths.newCase}
                variant="contained"
                startIcon={<Plus size={18} />}
              >
                {t('cases.newCase')}
              </Button>
            </Can>
          </>
        }
      />
      <QueryState query={summary}>
        {(d) => (
          <Box sx={{ display: 'grid', gap: 4 }}>
            <ResponsiveGrid min={200}>
              <KpiCard
                label={t('dashboard.openCases')}
                value={f.number(d.openCases.value)}
                icon={<Inbox size={18} />}
                trend={
                  <TrendIndicator
                    current={d.openCases.value}
                    previous={d.openCases.previous}
                    goodWhen="down"
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
              <KpiCard
                label={t('dashboard.slaAtRisk')}
                emphasis="warning"
                value={f.number(d.slaAtRisk.value)}
                icon={<Timer size={18} />}
                trend={
                  <TrendIndicator
                    current={d.slaAtRisk.value}
                    previous={d.slaAtRisk.previous}
                    goodWhen="down"
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
              <KpiCard
                label={t('dashboard.slaBreached')}
                emphasis="danger"
                value={f.number(d.slaBreached.value)}
                icon={<AlarmClockOff size={18} />}
                trend={
                  <TrendIndicator
                    current={d.slaBreached.value}
                    previous={d.slaBreached.previous}
                    goodWhen="down"
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
              <KpiCard
                label={t('dashboard.resolvedToday')}
                value={f.number(d.resolvedToday.value)}
                icon={<CheckCheck size={18} />}
                trend={
                  <TrendIndicator
                    current={d.resolvedToday.value}
                    previous={d.resolvedToday.previous}
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
              <KpiCard
                label={t('dashboard.avgResolution')}
                value={t('dashboard.hours', {
                  value: f.number(d.avgResolutionHours.value, { maximumFractionDigits: 1 }),
                })}
                icon={<Clock size={18} />}
                trend={
                  <TrendIndicator
                    current={d.avgResolutionHours.value}
                    previous={d.avgResolutionHours.previous}
                    goodWhen="down"
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
              <KpiCard
                label={t('dashboard.csat')}
                value={f.percent(d.csat.value)}
                icon={<ThumbsUp size={18} />}
                trend={
                  <TrendIndicator
                    current={d.csat.value}
                    previous={d.csat.previous}
                    label={t('dashboard.vsLastWeek')}
                  />
                }
              />
            </ResponsiveGrid>
            <Box
              sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' } }}
            >
              <SectionCard title={t('dashboard.trendTitle')}>
                <TrendLineChart
                  title={t('dashboard.trendTitle')}
                  data={d.trend}
                  xKey="date"
                  xLabel={t('cases.createdAt')}
                  formatX={(v) => f.date(v).replace(/ \d{4}$/, '')}
                  series={[
                    { key: 'created', label: t('dashboard.created') },
                    { key: 'resolved', label: t('dashboard.resolved') },
                  ]}
                />
              </SectionCard>
              <SectionCard title={t('dashboard.byPriority')}>
                <BreakdownBarChart
                  title={t('dashboard.byPriority')}
                  data={d.byPriority.map((p) => ({
                    label: t(`enums.priority.${p.key as Priority}`),
                    value: p.count,
                  }))}
                  colors={d.byPriority.map(
                    (p) => tokens.tones[PRIORITY_META[p.key as Priority].tone].solid,
                  )}
                />
              </SectionCard>
            </Box>
            <Box
              sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', lg: '1fr 2fr' } }}
            >
              <SectionCard title={t('dashboard.byStatus')}>
                <BreakdownBarChart
                  title={t('dashboard.byStatus')}
                  data={d.byStatus.map((s) => ({
                    label: t(`enums.caseStatus.${s.key as CaseStatus}`),
                    value: s.count,
                  }))}
                  colors={d.byStatus.map(
                    (s) => tokens.tones[CASE_STATUS_META[s.key as CaseStatus].tone].solid,
                  )}
                />
              </SectionCard>
              <SectionCard
                title={t('dashboard.atRiskList')}
                actions={
                  <Button
                    component={Link}
                    to={`${paths.cases}?slaState=AT_RISK,BREACHED&sort=dueAt,asc`}
                    size="small"
                  >
                    {t('app.viewAll')}
                  </Button>
                }
              >
                <AttentionList items={d.attention} />
              </SectionCard>
            </Box>
          </Box>
        )}
      </QueryState>
    </>
  );
}
