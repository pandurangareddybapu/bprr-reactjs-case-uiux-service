import { canEditCase } from '@cm/auth-core';
import {
  availableTransitions,
  TRANSITIONS_REQUIRING_COMMENT,
  type CaseDetail,
  type CaseStatus,
} from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useTransitionCase } from '@cm/query';
import { ConfirmDialog, FormTextField, SectionCard, useToast, WorkflowStepper } from '@cm/ui-web';
import { transitionSchema, type TransitionForm } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Stack } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

/** Lifecycle stepper plus the transitions the backend allows for this user. */
export function WorkflowPanel({ item }: { item: CaseDetail }) {
  const t = useT();
  const toast = useToast();
  const showError = useApiErrorToast();
  const { user } = useAuth();
  const transition = useTransitionCase(item.id);
  const [target, setTarget] = useState<CaseStatus | null>(null);
  const form = useForm<TransitionForm>({
    resolver: zodResolver(transitionSchema),
    defaultValues: { targetStatus: 'IN_PROGRESS', comment: '' },
  });
  const options = canEditCase(user, item)
    ? availableTransitions(item.status, item.allowedTransitions)
    : [];

  const open = (status: CaseStatus) => {
    form.reset({ targetStatus: status, comment: '' });
    setTarget(status);
  };
  const submit = form.handleSubmit((values) =>
    transition.mutate(
      { targetStatus: values.targetStatus, comment: values.comment || undefined },
      {
        onSuccess: () => {
          toast.success(t('cases.updated'));
          setTarget(null);
        },
        onError: showError,
      },
    ),
  );

  return (
    <SectionCard title={t('cases.workflow')}>
      <Box sx={{ py: 2, overflowX: 'auto' }}>
        <WorkflowStepper status={item.status} />
      </Box>
      {options.length > 0 && (
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', mt: 3 }}>
          {options.map((s) => (
            <Button
              key={s}
              variant={s === 'RESOLVED' ? 'contained' : 'outlined'}
              color={s === 'ESCALATED' ? 'error' : 'primary'}
              onClick={() => open(s)}
            >
              {t('cases.transition', { status: t(`enums.caseStatus.${s}`) })}
            </Button>
          ))}
        </Stack>
      )}
      <ConfirmDialog
        open={!!target}
        title={t('cases.transitionTitle')}
        description={
          target ? t('cases.transition', { status: t(`enums.caseStatus.${target}`) }) : undefined
        }
        busy={transition.isPending}
        onClose={() => setTarget(null)}
        onConfirm={() => void submit()}
      >
        <Box sx={{ mt: 3 }}>
          <FormTextField
            control={form.control}
            name="comment"
            label={t('cases.transitionComment')}
            multiline
            minRows={3}
            required={!!target && TRANSITIONS_REQUIRING_COMMENT.has(target)}
          />
        </Box>
      </ConfirmDialog>
    </SectionCard>
  );
}
