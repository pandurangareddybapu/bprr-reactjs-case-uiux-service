import { PERMISSIONS } from '@cm/auth-core';
import { PAGE_SIZE_OPTIONS } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { useApi, useCases } from '@cm/query';
import {
  selectHiddenCaseColumns,
  selectTableDensity,
  useAppDispatch,
  useAppSelector,
  workspaceActions,
} from '@cm/state';
import {
  CaseCard,
  ColumnChooser,
  DataTable,
  EmptyState,
  ErrorState,
  ExportAction,
  PageHeader,
  useLinkComponent,
  type RowSelectionState,
} from '@cm/ui-web';
import { normalizeError } from '@cm/api-client';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Plus, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Can, useAuth } from '../../../app/providers/AuthProvider';
import { paths } from '../../../app/router/paths';
import { useApiErrorToast } from '../../../components/useApiErrorToast';
import { BulkAssignDialog } from '../components/BulkAssignDialog';
import { CaseFilters } from '../components/CaseFilters';
import { caseColumns } from '../components/caseColumns';
import { SavedViews } from '../components/SavedViews';
import { useCaseSearch } from '../hooks/useCaseSearch';

export function CaseListPage() {
  const t = useT();
  const f = useFormat();
  const api = useApi();
  const navigate = useNavigate();
  const RouterLink = useLinkComponent();
  const { can } = useAuth();
  const dispatch = useAppDispatch();
  const showError = useApiErrorToast();
  const hidden = useAppSelector(selectHiddenCaseColumns);
  const density = useAppSelector(selectTableDensity);
  const { criteria, update, reset, search } = useCaseSearch();
  const query = useCases(criteria);
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [bulkOpen, setBulkOpen] = useState(false);

  const columns = useMemo(() => caseColumns(t, f, RouterLink), [t, f, RouterLink]);
  const hideable = columns
    .filter((c) => c.enableHiding !== false)
    .map((c) => ({ id: c.id!, label: String(c.header) }));
  const selectedIds = Object.keys(selection).filter((k) => selection[k]);
  const error = query.error ? normalizeError(query.error) : null;

  return (
    <>
      <PageHeader
        title={t('cases.title')}
        subtitle={t('cases.subtitle')}
        documentTitle={`${t('cases.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('cases.title') },
        ]}
        actions={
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
        }
      />
      <CaseFilters
        criteria={criteria}
        onChange={(patch) => {
          setSelection({});
          update(patch);
        }}
        onReset={reset}
        actions={
          <>
            <SavedViews currentSearch={search} />
            <ColumnChooser
              columns={hideable}
              hidden={hidden}
              onToggle={(id) => dispatch(workspaceActions.toggleCaseColumn(id))}
            />
            <Can permission={PERMISSIONS.caseExport}>
              <ExportAction
                fileName={`cases-${new Date().toISOString().slice(0, 10)}.csv`}
                load={() => api.cases.exportCsv(criteria)}
                onError={showError}
              />
            </Can>
          </>
        }
      />
      <DataTable
        caption={t('cases.title')}
        data={query.data?.content ?? []}
        columns={columns}
        getRowId={(r) => r.id}
        totalRows={query.data?.totalElements ?? 0}
        page={criteria.page}
        pageSize={criteria.size}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={(page) => update({ page }, { resetPage: false })}
        onPageSizeChange={(size) => update({ size })}
        sorting={
          criteria.sort
            ? [{ id: criteria.sort.field, desc: criteria.sort.direction === 'desc' }]
            : []
        }
        onSortingChange={(s) =>
          update({
            sort: s[0]
              ? { field: s[0].id as never, direction: s[0].desc ? 'desc' : 'asc' }
              : undefined,
          })
        }
        enableSelection={can(PERMISSIONS.caseBulk)}
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        columnVisibility={Object.fromEntries(hidden.map((h) => [h, false]))}
        density={density}
        loading={query.isPending}
        fetching={query.isFetching}
        onRowClick={(row) => navigate(paths.case(row.id))}
        renderCard={(row) => <CaseCard item={row} href={paths.case(row.id)} />}
        error={
          error ? (
            <ErrorState
              messageKey={error.messageKey}
              reference={error.correlationId}
              onRetry={() => void query.refetch()}
              dense
            />
          ) : undefined
        }
        empty={
          <EmptyState
            title={t('cases.emptyTitle')}
            description={t('cases.emptyBody')}
            action={<Button onClick={reset}>{t('cases.clearFilters')}</Button>}
          />
        }
        toolbar={
          selectedIds.length > 0 ? (
            <Stack
              direction="row"
              role="region"
              aria-label={t('cases.selected', { count: selectedIds.length })}
              sx={{ px: 4, py: 2, gap: 2, alignItems: 'center', bgcolor: 'action.selected' }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {t('cases.selected', { count: selectedIds.length })}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Button
                size="small"
                variant="contained"
                startIcon={<UserPlus size={16} />}
                onClick={() => setBulkOpen(true)}
              >
                {t('cases.bulkAssign')}
              </Button>
            </Stack>
          ) : undefined
        }
      />
      <BulkAssignDialog
        open={bulkOpen}
        caseIds={selectedIds}
        onClose={() => setBulkOpen(false)}
        onDone={() => {
          setBulkOpen(false);
          setSelection({});
        }}
      />
    </>
  );
}
