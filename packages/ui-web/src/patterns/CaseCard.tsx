import type { CaseSummary } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { Box, Card, CardActionArea, Stack, Typography } from '@mui/material';
import { PriorityIndicator, SlaCountdown, StatusBadge } from '../feedback/status';
import { useLinkComponent } from '../layout/LinkContext';

/** Compact case representation for mobile-web lists, dashboards and side panels. */
export function CaseCard({ item, href }: { item: CaseSummary; href: string }) {
  const t = useT();
  const Link = useLinkComponent();
  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardActionArea component={Link} href={href} sx={{ p: 3 }}>
        <Stack sx={{ gap: 1.5 }}>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}
          >
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
              {item.caseNumber}
            </Typography>
            <StatusBadge status={item.status} />
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.35 }}>
            {item.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {item.customerName} · {item.assigneeName ?? t('cases.unassigned')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <PriorityIndicator priority={item.priority} />
            <SlaCountdown sla={item} compact />
          </Box>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
