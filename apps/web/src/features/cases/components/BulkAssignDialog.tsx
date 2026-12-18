import { useT } from '@cm/localization/react';
import { useBulkAssign, useUsers } from '@cm/query';
import { ConfirmDialog, useToast } from '@cm/ui-web';
import { MenuItem, TextField } from '@mui/material';
import { useState } from 'react';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

export function BulkAssignDialog({
  open,
  caseIds,
  onClose,
  onDone,
}: {
  open: boolean;
  caseIds: string[];
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useT();
  const toast = useToast();
  const showError = useApiErrorToast();
  const { data: users = [] } = useUsers();
  const bulk = useBulkAssign();
  const [assigneeId, setAssigneeId] = useState('');
  return (
    <ConfirmDialog
      open={open}
      title={t('cases.bulkAssign')}
      description={t('cases.selected', { count: caseIds.length })}
      confirmLabel={t('cases.assign')}
      busy={bulk.isPending}
      onClose={onClose}
      onConfirm={() =>
        assigneeId &&
        bulk.mutate(
          { caseIds, assigneeId },
          {
            onSuccess: (r) => {
              toast.success(`${t('cases.updated')} (${r.updated})`);
              onDone();
            },
            onError: showError,
          },
        )
      }
    >
      <TextField
        select
        label={t('cases.assignTo')}
        value={assigneeId}
        onChange={(e) => setAssigneeId(e.target.value)}
        sx={{ mt: 3 }}
      >
        {users
          .filter((u) => u.roles.includes('AGENT') || u.roles.includes('SUPERVISOR'))
          .map((u) => (
            <MenuItem key={u.id} value={u.id}>
              {u.displayName} ({u.openCases ?? 0})
            </MenuItem>
          ))}
      </TextField>
    </ConfirmDialog>
  );
}
