import { useFormat, useT } from '@cm/localization/react';
import { useMarkNotificationRead, useNotifications } from '@cm/query';
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Popover,
  Tooltip,
  Typography,
} from '@mui/material';
import { Bell } from 'lucide-react';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '../app/router/paths';

/** Header notification centre with unread badge (announced via aria-label). */
export function NotificationBell() {
  const t = useT();
  const f = useFormat();
  const navigate = useNavigate();
  const { data = [] } = useNotifications();
  const markRead = useMarkNotificationRead();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  const unread = data.filter((n) => !n.read).length;
  const label = `${t('notifications.open')} — ${t('notifications.unread', { count: unread })}`;
  return (
    <>
      <Tooltip title={t('notifications.title')}>
        <IconButton
          aria-label={label}
          aria-haspopup="dialog"
          aria-controls={anchor ? id : undefined}
          onClick={(e) => setAnchor(e.currentTarget)}
        >
          <Badge badgeContent={unread} color="error" max={99}>
            <Bell size={20} />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        id={id}
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { width: 380, maxWidth: 'calc(100vw - 16px)' },
            role: 'dialog',
            'aria-label': t('notifications.title'),
          } as object,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 4,
            py: 3,
          }}
        >
          <Typography variant="h6" component="h2">
            {t('notifications.title')}
          </Typography>
          <Button size="small" disabled={!unread} onClick={() => markRead.mutate(undefined)}>
            {t('notifications.markAllRead')}
          </Button>
        </Box>
        <Divider />
        <List dense sx={{ maxHeight: 420, overflowY: 'auto' }}>
          {data.slice(0, 8).map((n) => (
            <ListItemButton
              key={n.id}
              onClick={() => {
                if (!n.read) markRead.mutate(n.id);
                setAnchor(null);
                if (n.caseId) navigate(paths.case(n.caseId));
              }}
              sx={{
                alignItems: 'flex-start',
                gap: 2,
                bgcolor: n.read ? undefined : 'action.hover',
              }}
            >
              {!n.read && (
                <Box
                  aria-hidden
                  sx={{
                    mt: 1.25,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    flexShrink: 0,
                  }}
                />
              )}
              <ListItemText
                primary={n.title}
                secondary={`${n.body} · ${f.relative(n.createdAt)}`}
                slotProps={{ primary: { sx: { fontWeight: n.read ? 400 : 600 } } }}
              />
            </ListItemButton>
          ))}
        </List>
        <Divider />
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Button
            size="small"
            onClick={() => {
              setAnchor(null);
              navigate(paths.notifications);
            }}
          >
            {t('app.viewAll')}
          </Button>
        </Box>
      </Popover>
    </>
  );
}
