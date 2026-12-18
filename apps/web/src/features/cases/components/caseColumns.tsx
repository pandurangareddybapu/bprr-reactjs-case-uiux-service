import type { CaseSummary } from '@cm/domain';
import type { Translate } from '@cm/localization';
import type { Formatters } from '@cm/localization';
import {
  PriorityIndicator,
  SlaCountdown,
  StatusBadge,
  type ColumnDef,
  type LinkComponentProps,
} from '@cm/ui-web';
import { Link, Typography } from '@mui/material';
import type { ComponentType } from 'react';
import { paths } from '../../../app/router/paths';

/** Column catalogue for the case grid. `id` doubles as the server sort field. */
export function caseColumns(
  t: Translate,
  f: Formatters,
  RouterLink: ComponentType<LinkComponentProps>,
): ColumnDef<CaseSummary>[] {
  return [
    {
      id: 'caseNumber',
      header: t('cases.caseNumber'),
      accessorKey: 'caseNumber',
      size: 110,
      enableHiding: false,
      cell: ({ row }) => (
        <Link
          component={RouterLink}
          href={paths.case(row.original.id)}
          onClick={(e) => e.stopPropagation()}
          sx={{ fontFamily: 'monospace', fontWeight: 600 }}
        >
          {row.original.caseNumber}
        </Link>
      ),
    },
    {
      id: 'title',
      header: t('cases.titleField'),
      accessorKey: 'title',
      enableHiding: false,
      cell: ({ row }) => (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            maxWidth: 360,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={row.original.title}
        >
          {row.original.title}
        </Typography>
      ),
    },
    {
      id: 'status',
      header: t('cases.status'),
      accessorKey: 'status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: 'priority',
      header: t('cases.priority'),
      accessorKey: 'priority',
      cell: ({ row }) => <PriorityIndicator priority={row.original.priority} />,
    },
    { id: 'customerName', header: t('cases.customer'), accessorKey: 'customerName' },
    {
      id: 'assigneeName',
      header: t('cases.assignee'),
      accessorKey: 'assigneeName',
      cell: ({ row }) => row.original.assigneeName ?? <em>{t('cases.unassigned')}</em>,
    },
    {
      id: 'category',
      header: t('cases.category'),
      enableSorting: false,
      cell: ({ row }) => t(`enums.category.${row.original.category}`),
    },
    {
      id: 'channel',
      header: t('cases.channel'),
      enableSorting: false,
      cell: ({ row }) => t(`enums.channel.${row.original.channel}`),
    },
    {
      id: 'dueAt',
      header: t('cases.sla'),
      accessorKey: 'dueAt',
      cell: ({ row }) => <SlaCountdown sla={row.original} compact />,
    },
    {
      id: 'updatedAt',
      header: t('cases.updatedAt'),
      accessorKey: 'updatedAt',
      cell: ({ row }) => (
        <time dateTime={row.original.updatedAt} title={f.dateTime(row.original.updatedAt)}>
          {f.relative(row.original.updatedAt)}
        </time>
      ),
    },
  ];
}
