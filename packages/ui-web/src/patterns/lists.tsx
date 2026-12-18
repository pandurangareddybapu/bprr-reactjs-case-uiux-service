import type { CaseDocument, Task } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { formatBytes } from '@cm/shared-utils';
import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import { Download, EllipsisVertical, FileText } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { PriorityIndicator, SlaCountdown, TaskStatusBadge } from '../feedback/status';
import { useLinkComponent } from '../layout/LinkContext';

export function DocumentList({
  documents,
  onDownload,
  canDownload = true,
}: {
  documents: CaseDocument[];
  onDownload: (doc: CaseDocument) => void;
  canDownload?: boolean;
}) {
  const t = useT();
  const f = useFormat();
  return (
    <List disablePadding aria-label={t('cases.documents')}>
      {documents.map((d) => (
        <ListItem
          key={d.id}
          divider
          secondaryAction={
            canDownload ? (
              <IconButton
                edge="end"
                onClick={() => onDownload(d)}
                aria-label={`${t('documents.download')} ${d.fileName}`}
              >
                <Download size={18} />
              </IconButton>
            ) : undefined
          }
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <FileText size={20} aria-hidden />
          </ListItemIcon>
          <ListItemText
            primary={d.fileName}
            secondary={`${formatBytes(d.sizeBytes)} · ${d.uploadedBy} · ${f.relative(d.uploadedAt)}`}
            slotProps={{ primary: { sx: { overflowWrap: 'anywhere', fontWeight: 500 } } }}
          />
        </ListItem>
      ))}
    </List>
  );
}

export function TaskList({
  tasks,
  hrefFor,
  onAdvance,
  busyId,
}: {
  tasks: Task[];
  hrefFor: (t: Task) => string;
  onAdvance?: (task: Task) => void;
  busyId?: string | null;
}) {
  const t = useT();
  const Link = useLinkComponent();
  return (
    <Stack component="ul" sx={{ listStyle: 'none', p: 0, m: 0, gap: 2 }}>
      {tasks.map((task) => (
        <Box
          component="li"
          key={task.id}
          sx={{
            p: 3,
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
            alignItems: 'center',
            opacity: task.status === 'DONE' ? 0.65 : 1,
          }}
        >
          <Stack sx={{ gap: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography
                component={Link}
                href={hrefFor(task)}
                variant="caption"
                sx={{ fontFamily: 'monospace', color: 'primary.main' }}
              >
                {task.caseNumber}
              </Typography>
              <TaskStatusBadge status={task.status} />
              <PriorityIndicator priority={task.priority} />
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {task.title}
            </Typography>
            <SlaCountdown
              compact
              sla={{
                status: task.status === 'DONE' ? 'RESOLVED' : 'IN_PROGRESS',
                createdAt: new Date(new Date(task.dueAt).getTime() - 24 * 3_600_000).toISOString(),
                dueAt: task.dueAt,
                resolvedAt: task.status === 'DONE' ? task.dueAt : null,
              }}
            />
          </Stack>
          {onAdvance && task.status !== 'DONE' && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => onAdvance(task)}
              disabled={busyId === task.id}
            >
              {task.status === 'OPEN' ? t('workQueue.start') : t('workQueue.markDone')}
            </Button>
          )}
        </Box>
      ))}
    </Stack>
  );
}

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
}

/** Overflow "more actions" menu (keyboard and screen-reader friendly). */
export function ActionMenu({ items, label }: { items: ActionMenuItem[]; label?: string }) {
  const t = useT();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  if (!items.length) return null;
  return (
    <>
      <IconButton
        aria-label={label ?? t('app.more')}
        aria-haspopup="menu"
        aria-controls={anchor ? id : undefined}
        aria-expanded={!!anchor}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <EllipsisVertical size={20} />
      </IconButton>
      <Menu id={id} anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {items.map((item) => (
          <MenuItem
            key={item.label}
            disabled={item.disabled}
            onClick={() => {
              setAnchor(null);
              item.onClick();
            }}
            sx={item.destructive ? { color: 'error.main' } : undefined}
          >
            {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
