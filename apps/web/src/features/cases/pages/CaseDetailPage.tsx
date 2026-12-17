import { normalizeError } from '@cm/api-client';
import { canEditCase, PERMISSIONS } from '@cm/auth-core';
import { CASE_STATUSES, type CaseStatus } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { useCase, useCaseActivities, useCustomer } from '@cm/query';
import { useAppDispatch, workspaceActions } from '@cm/state';
import {
  ActivityTimeline,
  BreachAlert,
  CustomerSummary,
  ErrorState,
  KeyValueList,
  LoadingState,
  PageHeader,
  PriorityIndicator,
  SectionCard,
  SlaCountdown,
  SplitLayout,
  StatusBadge,
  useLinkComponent,
} from '@cm/ui-web';
import { Box, Chip, Divider, Link, Tab, Tabs } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useAuth } from '../../../app/providers/AuthProvider';
import { paths } from '../../../app/router/paths';
import { AssignmentPanel } from '../../assignments';
import { CaseDocumentsPanel } from '../../documents';
import { WorkflowPanel } from '../../workflows';
import { CommentForm } from '../components/CommentForm';

export function CaseDetailPage() {
  const t = useT();
  const f = useFormat();
  const { caseId = '' } = useParams();
  const { user, can } = useAuth();
  const dispatch = useAppDispatch();
  const RouterLink = useLinkComponent();
  const query = useCase(caseId);
  const activities = useCaseActivities(query.data?.id);
  const customer = useCustomer(query.data?.customerId);
  const [tab, setTab] = useState<'activity' | 'documents'>('activity');
  const item = query.data;

  useEffect(() => {
    if (item)
      dispatch(
        workspaceActions.caseViewed({
          id: item.id,
          caseNumber: item.caseNumber,
          title: item.title,
        }),
      );
  }, [item, dispatch]);

  if (query.isPending) return <LoadingState />;
  if (!item) {
    const e = normalizeError(query.error);
    return (
      <ErrorState
        messageKey={e.kind === 'notFound' ? 'cases.notFound' : e.messageKey}
        reference={e.correlationId}
        onRetry={() => void query.refetch()}
      />
    );
  }
  const editable = canEditCase(user, item);
  const translateValue = (type: string, v: string) =>
    type === 'STATUS_CHANGED' && (CASE_STATUSES as readonly string[]).includes(v)
      ? t(`enums.caseStatus.${v as CaseStatus}`)
      : type === 'PRIORITY_CHANGED'
        ? t(`enums.priority.${v as 'LOW'}`)
        : v;

  return (
    <>
      <PageHeader
        title={item.title}
        documentTitle={`${item.caseNumber} · ${t('app.name')}`}
        breadcrumbs={[{ label: t('nav.cases'), href: paths.cases }, { label: item.caseNumber }]}
        meta={
          <>
            <Chip
              label={item.caseNumber}
              size="small"
              variant="outlined"
              sx={{ fontFamily: 'monospace' }}
            />
            <StatusBadge status={item.status} size="medium" />
            <PriorityIndicator priority={item.priority} />
          </>
        }
      />
      <SplitLayout
        main={
          <>
            <BreachAlert sla={item} />
            <WorkflowPanel item={item} />
            <SectionCard title={t('cases.detailsSection')}>
              <KeyValueList
                columns={3}
                items={[
                  { label: t('cases.category'), value: t(`enums.category.${item.category}`) },
                  { label: t('cases.channel'), value: t(`enums.channel.${item.channel}`) },
                  { label: t('cases.team'), value: item.teamName },
                  { label: t('cases.createdAt'), value: f.dateTime(item.createdAt) },
                  { label: t('cases.updatedAt'), value: f.dateTime(item.updatedAt) },
                  { label: t('cases.dueAt'), value: f.dateTime(item.dueAt) },
                ]}
              />
              <Divider sx={{ my: 4 }} />
              <Box component="p" sx={{ m: 0, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {item.description}
              </Box>
              {item.tags && item.tags.length > 0 && (
                <Box
                  sx={{ display: 'flex', gap: 1, mt: 3, flexWrap: 'wrap' }}
                  aria-label={t('cases.tags')}
                >
                  {item.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" />
                  ))}
                </Box>
              )}
            </SectionCard>
            <Box>
              <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                aria-label={t('cases.overview')}
                sx={{ mb: 3 }}
              >
                <Tab
                  value="activity"
                  label={t('cases.timeline')}
                  id="tab-activity"
                  aria-controls="panel-activity"
                />
                <Tab
                  value="documents"
                  label={`${t('cases.documents')} (${item.documentCount})`}
                  id="tab-documents"
                  aria-controls="panel-documents"
                />
              </Tabs>
              <Box role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
                {tab === 'activity' ? (
                  <SectionCard>
                    {can(PERMISSIONS.caseComment) && item.status !== 'CLOSED' && (
                      <>
                        <CommentForm caseId={item.id} />
                        <Divider sx={{ my: 4 }} />
                      </>
                    )}
                    {activities.isPending ? (
                      <LoadingState inline />
                    ) : (
                      <ActivityTimeline
                        items={activities.data ?? []}
                        translateValue={translateValue}
                      />
                    )}
                  </SectionCard>
                ) : (
                  <CaseDocumentsPanel caseId={item.id} editable={editable} />
                )}
              </Box>
            </Box>
          </>
        }
        side={
          <>
            <SectionCard title={t('cases.sla')}>
              <SlaCountdown sla={item} />
            </SectionCard>
            <AssignmentPanel item={item} />
            <SectionCard
              title={t('cases.customer')}
              actions={
                <Link component={RouterLink} href={paths.customer(item.customerId)} variant="body2">
                  {t('customers.profile')}
                </Link>
              }
            >
              {customer.data ? (
                <CustomerSummary customer={customer.data} compact />
              ) : (
                <LoadingState inline />
              )}
            </SectionCard>
          </>
        }
      />
    </>
  );
}
