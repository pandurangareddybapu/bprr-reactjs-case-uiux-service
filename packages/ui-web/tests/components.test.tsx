import { zodResolver } from '@hookform/resolvers/zod';
import { buildCase } from '@cm/testing';
import { createCaseSchema } from '@cm/validation';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import {
  DataTable,
  ErrorState,
  FileUpload,
  FormTextField,
  KpiCard,
  PriorityIndicator,
  SearchBar,
  SlaCountdown,
  StatusBadge,
  TrendIndicator,
  type ColumnDef,
} from '../src';
import { renderUi } from './render';

describe('status primitives', () => {
  it('always render a text label, never colour alone', () => {
    renderUi(
      <>
        <StatusBadge status="ESCALATED" />
        <PriorityIndicator priority="CRITICAL" />
        <PriorityIndicator priority="LOW" showLabel={false} />
      </>,
    );
    expect(screen.getByText('Escalated')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Low' })).toBeInTheDocument();
  });

  it('shows SLA progress and overdue time', () => {
    const now = Date.now();
    renderUi(
      <SlaCountdown
        sla={{
          status: 'IN_PROGRESS',
          createdAt: new Date(now - 30 * 3_600_000).toISOString(),
          dueAt: new Date(now - 2 * 3_600_000).toISOString(),
        }}
      />,
    );
    expect(screen.getByText('Breached')).toBeInTheDocument();
    expect(screen.getByText(/overdue/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('trend indicator conveys direction with sign, and semantics via goodWhen', () => {
    renderUi(
      <KpiCard
        label="Breached"
        value={12}
        trend={<TrendIndicator current={12} previous={10} goodWhen="down" />}
      />,
    );
    expect(screen.getByRole('article', { name: 'Breached' })).toHaveTextContent('+20%');
  });
});

describe('ErrorState', () => {
  it('shows translated text and a reference, never raw server text', () => {
    const retry = vi.fn();
    renderUi(<ErrorState messageKey="errors.forbidden" reference="cm-123" onRetry={retry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('You do not have permission to do that.');
    expect(screen.getByText('Reference: cm-123')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalled();
  });
});

describe('SearchBar', () => {
  it('debounces input and clears with Escape', async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    renderUi(<SearchBar value="" onChange={onChange} placeholder="Search cases" />);
    const input = screen.getByRole('searchbox', { name: 'Search cases' });
    fireEvent.change(input, { target: { value: 'C' } });
    fireEvent.change(input, { target: { value: 'CM-1' } });
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('CM-1');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(onChange).toHaveBeenLastCalledWith('');
    vi.useRealTimers();
  });
});

describe('FileUpload', () => {
  it('rejects files over the policy size with an announced error', () => {
    const onFile = vi.fn();
    const { container } = renderUi(<FileUpload onFile={onFile} />);
    const big = new File([new Uint8Array(11 * 1024 * 1024)], 'big.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(container.querySelector('input[type=file]')!, { target: { files: [big] } });
    expect(onFile).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('File is larger than 10 MB');
  });
});

describe('FormTextField', () => {
  function Form({ onValid }: { onValid: () => void }) {
    const { control, handleSubmit } = useForm({
      resolver: zodResolver(createCaseSchema.pick({ title: true })),
      defaultValues: { title: '' },
    });
    return (
      <form onSubmit={handleSubmit(onValid)}>
        <FormTextField control={control} name="title" label="Title" required />
        <button type="submit">Save</button>
      </form>
    );
  }

  it('shows translated, accessible validation errors', async () => {
    const onValid = vi.fn();
    renderUi(<Form onValid={onValid} />);
    await userEvent.type(screen.getByRole('textbox', { name: /Title/ }), 'abc');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    const input = screen.getByRole('textbox', { name: /Title/ });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Must be at least 5 characters');
    expect(onValid).not.toHaveBeenCalled();
  });
});

describe('DataTable', () => {
  type Row = ReturnType<typeof buildCase>;
  const rows: Row[] = [buildCase({ title: 'Alpha' }), buildCase({ title: 'Beta' })];
  const columns: ColumnDef<Row>[] = [
    { id: 'caseNumber', header: 'Case #', accessorKey: 'caseNumber' },
    { id: 'title', header: 'Title', accessorKey: 'title' },
    {
      id: 'status',
      header: 'Status',
      enableSorting: false,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ];

  it('renders accessible headers, server-side sorting and selection', async () => {
    const onSortingChange = vi.fn();
    const onRowSelectionChange = vi.fn();
    renderUi(
      <DataTable
        caption="Cases"
        data={rows}
        columns={columns}
        getRowId={(r) => r.id}
        totalRows={42}
        page={0}
        pageSize={25}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        sorting={[{ id: 'title', desc: false }]}
        onSortingChange={onSortingChange}
        enableSelection
        rowSelection={{}}
        onRowSelectionChange={onRowSelectionChange}
      />,
    );
    const table = screen.getByRole('table', { name: 'Cases' });
    expect(within(table).getByRole('columnheader', { name: 'Title' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(within(table).getByRole('columnheader', { name: 'Case #' })).toHaveAttribute(
      'aria-sort',
      'none',
    );
    await userEvent.click(within(table).getByRole('button', { name: 'Title' }));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: 'title', desc: true }]);
    await userEvent.click(within(table).getAllByRole('checkbox')[1]!);
    expect(onRowSelectionChange).toHaveBeenCalled();
    expect(screen.getByText('1–25 of 42')).toBeInTheDocument();
  });

  it('shows the empty state when there are no rows', () => {
    renderUi(
      <DataTable
        caption="Cases"
        data={[]}
        columns={columns}
        getRowId={(r) => r.id}
        totalRows={0}
        page={0}
        pageSize={25}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        empty={<p>Nothing here</p>}
      />,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
