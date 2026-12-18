import type { Activity } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import {
  ArrowRight,
  FileText,
  MessageSquare,
  Plus,
  Signal,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<Activity['type'], LucideIcon> = {
  CREATED: Plus,
  STATUS_CHANGED: ArrowRight,
  COMMENT: MessageSquare,
  ASSIGNED: UserCheck,
  DOCUMENT_ADDED: FileText,
  PRIORITY_CHANGED: Signal,
};

/** Chronological activity feed rendered as an ordered list. */
export function ActivityTimeline({
  items,
  translateValue,
}: {
  items: Activity[];
  translateValue?: (type: Activity['type'], value: string) => string;
}) {
  const t = useT();
  const f = useFormat();
  const show = (a: Activity, v: string | null | undefined) =>
    v ? (translateValue ? translateValue(a.type, v) : v) : null;
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {items.map((a, i) => {
        const IconComponent = ICONS[a.type];
        const from = show(a, a.fromValue);
        const to = show(a, a.toValue);
        return (
          <Box
            component="li"
            key={a.id}
            sx={{
              display: 'grid',
              gridTemplateColumns: '32px 1fr',
              gap: 2,
              pb: i === items.length - 1 ? 0 : 3,
              position: 'relative',
            }}
          >
            {i < items.length - 1 && (
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  left: 15,
                  top: 32,
                  bottom: 0,
                  width: 2,
                  bgcolor: 'divider',
                }}
              />
            )}
            <Box
              aria-hidden
              sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'action.hover',
                color: 'text.secondary',
              }}
            >
              <IconComponent size={16} />
            </Box>
            <Stack sx={{ gap: 0.5, minWidth: 0, pt: 0.5 }}>
              <Typography variant="body2">
                <Box component="strong" sx={{ fontWeight: 600 }}>
                  {a.actorName}
                </Box>{' '}
                {t(`enums.activity.${a.type}`)}
                {from && to && (
                  <>
                    {': '}
                    <Box component="span" sx={{ color: 'text.secondary' }}>
                      {from}
                    </Box>{' '}
                    → <strong>{to}</strong>
                  </>
                )}
                {!from && to && (
                  <>
                    {': '}
                    <strong>{to}</strong>
                  </>
                )}
              </Typography>
              {a.message && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: a.internal ? 'action.selected' : 'action.hover',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {a.internal && (
                    <Chip
                      size="small"
                      label={t('cases.internalNote').split(' (')[0]}
                      sx={{ mb: 1 }}
                    />
                  )}
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {a.message}
                  </Typography>
                </Box>
              )}
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                <time dateTime={a.createdAt} title={f.dateTime(a.createdAt)}>
                  {f.relative(a.createdAt)}
                </time>
              </Typography>
            </Stack>
          </Box>
        );
      })}
    </Box>
  );
}
