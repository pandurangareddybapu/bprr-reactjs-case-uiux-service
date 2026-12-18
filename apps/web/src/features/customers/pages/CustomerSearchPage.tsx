import {
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  type Customer,
  type CustomerSegment,
  type CustomerStatus,
} from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useCustomers } from '@cm/query';
import {
  CustomerStatusBadge,
  DataTable,
  EmptyState,
  FilterBar,
  MaskedValue,
  MultiSelect,
  PageHeader,
  SearchBar,
  useLinkComponent,
  type ColumnDef,
} from '@cm/ui-web';
import { Card, CardActionArea, Link, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { paths } from '../../../app/router/paths';

export function CustomerSearchPage() {
  const t = useT();
  const navigate = useNavigate();
  const RouterLink = useLinkComponent();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const size = [10, 25, 50].includes(Number(params.get('size'))) ? Number(params.get('size')) : 25;
  const status = (params
    .get('status')
    ?.split(',')
    .filter((s) => (CUSTOMER_STATUSES as readonly string[]).includes(s)) ?? []) as CustomerStatus[];
  const segment = (params
    .get('segment')
    ?.split(',')
    .filter((s) => (CUSTOMER_SEGMENTS as readonly string[]).includes(s)) ??
    []) as CustomerSegment[];
  const sort = params.get('sort') ?? 'name,asc';
  const query = useCustomers({ q: q || undefined, status, segment, page, size, sort });

  const set = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        id: 'customerNumber',
        header: t('customers.customerNumber'),
        accessorKey: 'customerNumber',
        cell: ({ row }) => (
          <Link
            component={RouterLink}
            href={paths.customer(row.original.id)}
            onClick={(e) => e.stopPropagation()}
            sx={{ fontFamily: 'monospace', fontWeight: 600 }}
          >
            {row.original.customerNumber}
          </Link>
        ),
      },
      { id: 'name', header: t('customers.name'), accessorKey: 'name' },
      {
        id: 'email',
        header: t('customers.email'),
        enableSorting: false,
        cell: ({ row }) => (
          <MaskedValue value={row.original.email} masked={row.original.sensitiveMasked} />
        ),
      },
      {
        id: 'segment',
        header: t('customers.segment'),
        enableSorting: false,
        cell: ({ row }) => t(`enums.segment.${row.original.segment}`),
      },
      {
        id: 'status',
        header: t('customers.status'),
        accessorKey: 'status',
        cell: ({ row }) => <CustomerStatusBadge status={row.original.status} />,
      },
      {
        id: 'openCases',
        header: t('customers.openCases'),
        enableSorting: false,
        accessorKey: 'openCases',
      },
    ],
    [t, RouterLink],
  );
  const [sortField, sortDir] = sort.split(',');

  return (
    <>
      <PageHeader
        title={t('customers.title')}
        subtitle={t('customers.subtitle')}
        documentTitle={`${t('customers.title')} · ${t('app.name')}`}
        breadcrumbs={[
          { label: t('nav.dashboard'), href: paths.dashboard },
          { label: t('customers.title') },
        ]}
      />
      <FilterBar
        search={
          <SearchBar
            value={q}
            onChange={(v) => set({ q: v || undefined })}
            placeholder={t('customers.searchPlaceholder')}
            clearLabel={t('app.clear')}
          />
        }
        chips={[
          ...status.map((s) => ({
            key: `s-${s}`,
            label: `${t('customers.status')}: ${t(`enums.customerStatus.${s}`)}`,
            onRemove: () => set({ status: status.filter((x) => x !== s).join(',') || undefined }),
          })),
          ...segment.map((s) => ({
            key: `g-${s}`,
            label: `${t('customers.segment')}: ${t(`enums.segment.${s}`)}`,
            onRemove: () => set({ segment: segment.filter((x) => x !== s).join(',') || undefined }),
          })),
        ]}
        onClearAll={
          status.length || segment.length || q ? () => setParams(new URLSearchParams()) : undefined
        }
        filters={
          <>
            <MultiSelect
              label={t('customers.status')}
              value={status}
              options={CUSTOMER_STATUSES.map((s) => ({
                value: s,
                label: t(`enums.customerStatus.${s}`),
              }))}
              onChange={(v) => set({ status: v.join(',') || undefined })}
            />
            <MultiSelect
              label={t('customers.segment')}
              value={segment}
              options={CUSTOMER_SEGMENTS.map((s) => ({ value: s, label: t(`enums.segment.${s}`) }))}
              onChange={(v) => set({ segment: v.join(',') || undefined })}
            />
          </>
        }
      />
      <DataTable
        caption={t('customers.title')}
        data={query.data?.content ?? []}
        columns={columns}
        getRowId={(r) => r.id}
        totalRows={query.data?.totalElements ?? 0}
        page={page}
        pageSize={size}
        pageSizeOptions={[10, 25, 50]}
        onPageChange={(p) => set({ page: String(p) })}
        onPageSizeChange={(s) => set({ size: String(s) })}
        sorting={[{ id: sortField ?? 'name', desc: sortDir === 'desc' }]}
        onSortingChange={(s) =>
          set({ sort: s[0] ? `${s[0].id},${s[0].desc ? 'desc' : 'asc'}` : undefined })
        }
        loading={query.isPending}
        fetching={query.isFetching}
        onRowClick={(c) => navigate(paths.customer(c.id))}
        renderCard={(c) => (
          <Card variant="outlined">
            <CardActionArea component={RouterLink} href={paths.customer(c.id)} sx={{ p: 3 }}>
              <Stack sx={{ gap: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{c.name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {c.customerNumber} · {t(`enums.segment.${c.segment}`)}
                </Typography>
                <CustomerStatusBadge status={c.status} />
              </Stack>
            </CardActionArea>
          </Card>
        )}
        empty={
          <EmptyState title={t('customers.emptyTitle')} description={t('customers.emptyBody')} />
        }
      />
    </>
  );
}
