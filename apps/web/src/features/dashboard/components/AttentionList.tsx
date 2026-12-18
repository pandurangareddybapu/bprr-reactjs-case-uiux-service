import type { CaseSummary } from '@cm/domain';
import { useT } from '@cm/localization/react';
import {
  EmptyState,
  PriorityIndicator,
  SlaCountdown,
  StatusBadge,
  useLinkComponent,
} from '@cm/ui-web';
import { Box, Link, Stack, Typography } from '@mui/material';
import { paths } from '../../../app/router/paths';

export function AttentionList({ items }: { items: CaseSummary[] }) {
  const t = useT();
  const RouterLink = useLinkComponent();
  if (!items.length) return <EmptyState dense title={t('workQueue.emptyTitle')} />;
  return (
    <Stack
      component="ul"
      sx={{ listStyle: 'none', m: 0, p: 0 }}
      divider={<Box component="li" aria-hidden sx={{ borderTop: 1, borderColor: 'divider' }} />}
    >
      {items.map((c) => (
        <Box
          component="li"
          key={c.id}
          sx={{
            py: 2.5,
            display: 'grid',
            gap: 1,
            gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
            alignItems: 'center',
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Link component={RouterLink} href={paths.case(c.id)} sx={{ fontWeight: 600 }}>
              {c.caseNumber} · {c.title}
            </Link>
            <Box sx={{ display: 'flex', gap: 2, mt: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusBadge status={c.status} />
              <PriorityIndicator priority={c.priority} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {c.customerName}
              </Typography>
            </Box>
          </Box>
          <SlaCountdown sla={c} compact />
        </Box>
      ))}
    </Stack>
  );
}
