import type { CaseDocument } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { useDocuments } from '@cm/query';
import { formatBytes } from '@cm/shared-utils';
import {
  DataTable,
  EmptyState,
  PageHeader,
  SearchBar,
  useLinkComponent,
  type ColumnDef,
} from '@cm/ui-web';
import { Box, IconButton, Link } from '@mui/material';
import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { paths } from '../../../app/router/paths';
import { useDownloadDocument } from '../components/useDownloadDocument';

export function DocumentsPage() {
  const t = useT();
  const f = useFormat();
  const RouterLink = useLinkComponent();
  const [criteria, setCriteria] = useState({ q: '', page: 0, size: 25 });
  const query = useDocuments({ ...criteria, q: criteria.q || undefined });
  const download = useDownloadDocument();
  const columns = useMemo<ColumnDef<CaseDocument>[]>(
    () => [
      { id: 'fileName', header: t('documents.fileName'), accessorKey: 'fileName' },
      {
        id: 'case',
        header: t('cases.caseNumber'),
        cell: ({ row }) => (
          <Link
            component={RouterLink}
            href={paths.case(row.original.caseId)}
            sx={{ fontFamily: 'monospace' }}
          >
            {row.original.caseNumber}
          </Link>
        ),
      },
      {
        id: 'size',
        header: t('documents.size'),
        cell: ({ row }) => formatBytes(row.original.sizeBytes),
      },
      { id: 'uploadedBy', header: t('documents.uploadedBy'), accessorKey: 'uploadedBy' },
      {
        id: 'uploadedAt',
        header: t('documents.uploadedAt'),
        cell: ({ row }) => f.dateTime(row.original.uploadedAt),
      },
      {
        id: 'actions',
        header: '',
        size: 56,
        cell: ({ row }) => (
          <IconButton
            size="small"
            aria-label={`${t('documents.download')} ${row.original.fileName}`}
            onClick={() => void download(row.original)}
          >
            <Download size={16} />
          </IconButton>
        ),
      },
    ],
    [t, f, RouterLink, download],
  );
  return (
    <>
      <PageHeader
        title={t('documents.title')}
        subtitle={t('documents.subtitle')}
        documentTitle={`${t('documents.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('documents.title') },
        ]}
      />
      <Box sx={{ mb: 4, maxWidth: 480 }}>
        <SearchBar
          value={criteria.q}
          onChange={(q) => setCriteria((c) => ({ ...c, q, page: 0 }))}
          placeholder={`${t('app.search')} ${t('documents.title').toLowerCase()}`}
        />
      </Box>
      <DataTable
        caption={t('documents.title')}
        data={query.data?.content ?? []}
        columns={columns}
        getRowId={(r) => r.id}
        totalRows={query.data?.totalElements ?? 0}
        page={criteria.page}
        pageSize={criteria.size}
        onPageChange={(page) => setCriteria((c) => ({ ...c, page }))}
        onPageSizeChange={(size) => setCriteria((c) => ({ ...c, size, page: 0 }))}
        loading={query.isPending}
        fetching={query.isFetching}
        empty={<EmptyState title={t('documents.emptyTitle')} />}
      />
    </>
  );
}
