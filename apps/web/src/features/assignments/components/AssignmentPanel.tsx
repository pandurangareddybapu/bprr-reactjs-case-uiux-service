import { canAssignCase, canEditCase } from '@cm/auth-core';
import type { CaseDetail } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useAssignCase, useTeams, useUsers } from '@cm/query';
import { SectionCard, useToast, UserAvatar } from '@cm/ui-web';
import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

/** Shows and changes case ownership. Controls appear only when policy allows. */
export function AssignmentPanel({ item }: { item: CaseDetail }) {
  const t = useT();
  const toast = useToast();
  const showError = useApiErrorToast();
  const { user } = useAuth();
  const assign = useAssignCase(item.id);
  const canAssign = canAssignCase(user, item);
  const canTakeIt = !item.assigneeId && canEditCase(user, item);
  const [teamId, setTeamId] = useState(item.teamId);
  const [assigneeId, setAssigneeId] = useState(item.assigneeId ?? '');
  const { data: teams = [] } = useTeams();
  const { data: users = [] } = useUsers(canAssign ? teamId : undefined);

  useEffect(() => {
    setTeamId(item.teamId);
    setAssigneeId(item.assigneeId ?? '');
  }, [item.teamId, item.assigneeId]);

  const submit = (body: { teamId: string; assigneeId: string | null }) =>
    assign.mutate(body, {
      onSuccess: (c) => toast.success(t('cases.assigned', { name: c.assigneeName ?? c.teamName })),
      onError: showError,
    });

  return (
    <SectionCard title={t('cases.assignee')} headingLevel="h2">
      <Stack sx={{ gap: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {item.assigneeName ? <UserAvatar name={item.assigneeName} size={36} /> : null}
          <Box>
            <Typography sx={{ fontWeight: 600 }}>
              {item.assigneeName ?? t('cases.unassigned')}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {item.teamName}
            </Typography>
          </Box>
        </Box>
        {canTakeIt && user && (
          <Button
            variant="outlined"
            startIcon={<UserCheck size={16} />}
            disabled={assign.isPending}
            onClick={() => submit({ teamId: item.teamId, assigneeId: user.id })}
          >
            {t('cases.assignToMe')}
          </Button>
        )}
        {canAssign && (
          <Box
            component="form"
            sx={{ display: 'grid', gap: 2 }}
            onSubmit={(e) => {
              e.preventDefault();
              submit({ teamId, assigneeId: assigneeId || null });
            }}
          >
            <TextField
              select
              label={t('cases.team')}
              value={teamId}
              onChange={(e) => {
                setTeamId(e.target.value);
                setAssigneeId('');
              }}
            >
              {teams.map((team) => (
                <MenuItem key={team.id} value={team.id}>
                  {team.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label={t('cases.assignTo')}
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
            >
              <MenuItem value="">
                <em>{t('cases.unassigned')}</em>
              </MenuItem>
              {users.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.displayName} ({u.openCases ?? 0})
                </MenuItem>
              ))}
            </TextField>
            <Button
              type="submit"
              variant="contained"
              disabled={
                assign.isPending ||
                (teamId === item.teamId && (assigneeId || null) === item.assigneeId)
              }
            >
              {item.assigneeId ? t('cases.reassign') : t('cases.assign')}
            </Button>
          </Box>
        )}
      </Stack>
    </SectionCard>
  );
}
