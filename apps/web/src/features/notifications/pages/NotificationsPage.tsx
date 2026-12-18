import { useFormat, useT } from '@cm/localization/react';
import { useMarkNotificationRead, useNotifications } from '@cm/query';
import { EmptyState, PageHeader, SectionCard, ToneBadge } from '@cm/ui-web';
import { Box, Button, List, ListItemButton, ListItemText } from '@mui/material';
import { useNavigate } from 'react-router';
import { paths } from '../../../app/router/paths';
import { QueryState } from '../../../components/QueryState';

const TONE = {
  SLA_BREACHED: 'danger',
  SLA_AT_RISK: 'warning',
  CASE_ASSIGNED: 'primary',
  COMMENT: 'info',
  SYSTEM: 'neutral',
} as const;

export function NotificationsPage() {
  const t = useT();
  const f = useFormat();
  const navigate = useNavigate();
  const query = useNotifications();
  const markRead = useMarkNotificationRead();
  const unread = query.data?.filter((n) => !n.read).length ?? 0;
  return (
    <>
      <PageHeader
        title={t('notifications.title')}
        subtitle={t('notifications.unread', { count: unread })}
        documentTitle={`${t('notifications.title')} · ${t('app.name')}`}
        actions={
          <Button variant="outlined" disabled={!unread} onClick={() => markRead.mutate(undefined)}>
            {t('notifications.markAllRead')}
          </Button>
        }
      />
      <SectionCard flush>
        <QueryState query={query}>
          {(items) =>
            items.length ? (
              <List disablePadding>
                {items.map((n) => (
                  <ListItemButton
                    key={n.id}
                    divider
                    onClick={() => {
                      if (!n.read) markRead.mutate(n.id);
                      if (n.caseId) navigate(paths.case(n.caseId));
                    }}
                    sx={{ gap: 3, py: 2.5, bgcolor: n.read ? undefined : 'action.hover' }}
                  >
                    <Box sx={{ width: 110, flexShrink: 0 }}>
                      <ToneBadge
                        tone={TONE[n.type]}
                        label={
                          n.type === 'SLA_BREACHED'
                            ? t('sla.breached')
                            : n.type === 'SLA_AT_RISK'
                              ? t('sla.atRisk')
                              : n.type === 'CASE_ASSIGNED'
                                ? t('cases.assign')
                                : n.type === 'COMMENT'
                                  ? t('cases.timeline')
                                  : t('app.name')
                        }
                      />
                    </Box>
                    <ListItemText
                      primary={n.title}
                      secondary={n.body}
                      slotProps={{ primary: { sx: { fontWeight: n.read ? 400 : 600 } } }}
                    />
                    <Box
                      component="time"
                      dateTime={n.createdAt}
                      sx={{ color: 'text.secondary', fontSize: 12, whiteSpace: 'nowrap' }}
                    >
                      {f.relative(n.createdAt)}
                    </Box>
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <EmptyState
                title={t('notifications.emptyTitle')}
                description={t('notifications.emptyBody')}
              />
            )
          }
        </QueryState>
      </SectionCard>
    </>
  );
}
