import { useT } from '@cm/localization/react';
import {
  Box,
  Checkbox,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, type ReactNode } from 'react';
import { TableSkeleton } from '../feedback/states';

export type TableDensity = 'compact' | 'standard' | 'comfortable';

const ROW_HEIGHT: Record<TableDensity, number> = { compact: 36, standard: 48, comfortable: 60 };
/** Virtualise only when the page is large enough for it to matter. */
const VIRTUALIZE_FROM = 60;

export interface DataTableProps<T> {
  /** Accessible name for the table. */
  caption: string;
  data: T[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[];
  getRowId: (row: T) => string;
  // Server-side pagination
  totalRows: number;
  page: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  // Server-side sorting
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  // Selection & visibility
  enableSelection?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  columnVisibility?: VisibilityState;
  // States
  loading?: boolean;
  fetching?: boolean;
  error?: ReactNode;
  empty?: ReactNode;
  density?: TableDensity;
  onRowClick?: (row: T) => void;
  /** Card renderer used on phones (below `sm`) instead of the grid. */
  renderCard?: (row: T) => ReactNode;
  maxHeight?: number | string;
  toolbar?: ReactNode;
}

/**
 * Dense, keyboard-friendly enterprise table built on TanStack Table (headless)
 * and TanStack Virtual — the MIT alternative to commercial data-grid tiers.
 * All paging/sorting is server-side: the table never holds the full dataset.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const t = useT();
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up('sm'));
  const scrollRef = useRef<HTMLDivElement>(null);
  const density = props.density ?? 'standard';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const columns: ColumnDef<T, any>[] = props.enableSelection
    ? [
        {
          id: '__select',
          enableSorting: false,
          enableHiding: false,
          size: 48,
          header: ({ table }) => (
            <Checkbox
              size="small"
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
              slotProps={{ input: { 'aria-label': t('cases.selected', { count: 'all' }) } }}
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              size="small"
              checked={row.getIsSelected()}
              onClick={(e) => e.stopPropagation()}
              onChange={row.getToggleSelectedHandler()}
              slotProps={{ input: { 'aria-label': `Select row ${row.id}` } }}
            />
          ),
        },
        ...props.columns,
      ]
    : props.columns;

  const table = useReactTable({
    data: props.data,
    columns,
    getRowId: props.getRowId,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    enableMultiSort: false,
    rowCount: props.totalRows,
    state: {
      sorting: props.sorting ?? [],
      rowSelection: props.rowSelection ?? {},
      columnVisibility: props.columnVisibility ?? {},
      pagination: { pageIndex: props.page, pageSize: props.pageSize },
    },
    enableRowSelection: !!props.enableSelection,
    onRowSelectionChange: props.onRowSelectionChange,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(props.sorting ?? []) : updater;
      props.onSortingChange?.(next);
    },
  });

  const rows = table.getRowModel().rows;
  const virtualize = rows.length >= VIRTUALIZE_FROM && !isMobile;
  const virtualizer = useVirtualizer({
    count: virtualize ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT[density],
    overscan: 10,
  });
  const virtualItems = virtualize ? virtualizer.getVirtualItems() : [];
  const paddingTop = virtualize && virtualItems.length ? virtualItems[0]!.start : 0;
  const paddingBottom =
    virtualize && virtualItems.length
      ? virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1]!.end
      : 0;
  const visibleRows: Row<T>[] = virtualize ? virtualItems.map((v) => rows[v.index]!) : rows;
  const colCount = table.getVisibleLeafColumns().length;

  const pagination = (
    <TablePagination
      component="div"
      count={props.totalRows}
      page={Math.min(props.page, Math.max(0, Math.ceil(props.totalRows / props.pageSize) - 1))}
      rowsPerPage={props.pageSize}
      rowsPerPageOptions={[...(props.pageSizeOptions ?? [10, 25, 50, 100])]}
      onPageChange={(_, p) => props.onPageChange(p)}
      onRowsPerPageChange={(e) => props.onPageSizeChange(Number(e.target.value))}
      labelRowsPerPage={t('cases.rowsPerPage')}
      labelDisplayedRows={({ from, to, count }) => t('cases.pageOf', { from, to, total: count })}
      sx={{ borderTop: 1, borderColor: 'divider' }}
    />
  );

  const body = (() => {
    if (props.loading) return <TableSkeleton columns={Math.min(colCount, 6)} />;
    if (props.error) return props.error;
    if (!rows.length) return props.empty;
    return null;
  })();

  return (
    <Paper sx={{ borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
      {props.toolbar}
      <Box sx={{ height: 4 }}>
        {props.fetching && !props.loading && <LinearProgress aria-label={t('app.loading')} />}
      </Box>
      {body ??
        (isMobile && props.renderCard ? (
          <Stack
            component="ul"
            aria-label={props.caption}
            sx={{ listStyle: 'none', m: 0, p: 2, gap: 2 }}
          >
            {rows.map((row) => (
              <li key={row.id}>{props.renderCard!(row.original)}</li>
            ))}
          </Stack>
        ) : (
          <TableContainer
            ref={scrollRef}
            sx={{ maxHeight: props.maxHeight ?? 'calc(100vh - 320px)', minHeight: 240 }}
          >
            <Table
              stickyHeader
              size={density === 'compact' ? 'small' : 'medium'}
              aria-label={props.caption}
              aria-rowcount={props.totalRows + 1}
              aria-busy={props.fetching}
            >
              <TableHead>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id}>
                    {hg.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      const canSort = header.column.getCanSort() && !!props.onSortingChange;
                      return (
                        <TableCell
                          key={header.id}
                          scope="col"
                          aria-sort={
                            sorted
                              ? sorted === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : canSort
                                ? 'none'
                                : undefined
                          }
                          sx={{
                            width: header.column.columnDef.size,
                            whiteSpace: 'nowrap',
                            bgcolor: 'background.paper',
                            py: 1.5,
                          }}
                        >
                          {header.isPlaceholder ? null : canSort ? (
                            <TableSortLabel
                              active={!!sorted}
                              direction={sorted || 'asc'}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </TableSortLabel>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHead>
              <TableBody>
                {paddingTop > 0 && (
                  <TableRow aria-hidden>
                    <TableCell colSpan={colCount} sx={{ height: paddingTop, p: 0, border: 0 }} />
                  </TableRow>
                )}
                {visibleRows.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    selected={row.getIsSelected()}
                    aria-rowindex={props.page * props.pageSize + row.index + 2}
                    onClick={props.onRowClick ? () => props.onRowClick!(row.original) : undefined}
                    sx={{
                      height: ROW_HEIGHT[density],
                      cursor: props.onRowClick ? 'pointer' : undefined,
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        sx={{
                          py: density === 'compact' ? 0.5 : density === 'comfortable' ? 2.5 : 1.25,
                          fontSize: 13,
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                {paddingBottom > 0 && (
                  <TableRow aria-hidden>
                    <TableCell colSpan={colCount} sx={{ height: paddingBottom, p: 0, border: 0 }} />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        ))}
      {pagination}
    </Paper>
  );
}

export type { ColumnDef, RowSelectionState, SortingState, VisibilityState };
