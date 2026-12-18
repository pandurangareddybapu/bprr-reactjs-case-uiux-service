import { useT } from '@cm/localization/react';
import { useAddComment } from '@cm/query';
import { FormSwitch, FormTextField } from '@cm/ui-web';
import { commentSchema, type CommentForm as CommentValues } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Stack } from '@mui/material';
import { Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

export function CommentForm({ caseId }: { caseId: string }) {
  const t = useT();
  const add = useAddComment(caseId);
  const showError = useApiErrorToast();
  const { control, handleSubmit, reset } = useForm<CommentValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: '', internal: true },
  });
  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit((v) =>
        add.mutate(
          { body: v.body, internal: !!v.internal },
          { onSuccess: () => reset({ body: '', internal: v.internal }), onError: showError },
        ),
      )}
      aria-label={t('cases.addComment')}
    >
      <FormTextField
        control={control}
        name="body"
        label={t('cases.addComment')}
        placeholder={t('cases.commentPlaceholder')}
        multiline
        minRows={2}
        maxRows={8}
      />
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: 1,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <FormSwitch control={control} name="internal" label={t('cases.internalNote')} />
        <Button
          type="submit"
          variant="contained"
          startIcon={<Send size={16} />}
          disabled={add.isPending}
        >
          {t('cases.postComment')}
        </Button>
      </Stack>
    </Box>
  );
}
