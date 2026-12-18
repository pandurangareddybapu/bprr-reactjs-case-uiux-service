import { CASE_CATEGORIES, CHANNELS, PRIORITIES, PRIORITY_META } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useCreateCase, useCustomers, useTeams, useUsers } from '@cm/query';
import {
  FormActions,
  FormSection,
  FormSelect,
  FormTextField,
  FullWidth,
  PageHeader,
  SectionCard,
  useToast,
} from '@cm/ui-web';
import { createCaseSchema, type CreateCaseForm, type CreateCasePayload } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Autocomplete, Button, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import { paths } from '../../../app/router/paths';
import { useApiErrorToast } from '../../../components/useApiErrorToast';
import { isApiError } from '@cm/api-client';

export function CaseCreatePage() {
  const t = useT();
  const toast = useToast();
  const navigate = useNavigate();
  const showError = useApiErrorToast();
  const [params] = useSearchParams();
  const create = useCreateCase();
  const { data: teams = [] } = useTeams();
  const [customerQuery, setCustomerQuery] = useState('');
  const customers = useCustomers({ q: customerQuery || undefined, page: 0, size: 10 });

  const form = useForm<CreateCaseForm, unknown, CreateCasePayload>({
    resolver: zodResolver(createCaseSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      category: 'GENERAL',
      channel: 'PHONE',
      customerId: params.get('customerId') ?? '',
      teamId: '',
      assigneeId: null,
      tags: [],
    },
  });
  const teamId = useWatch({ control: form.control, name: 'teamId' });
  const priority = useWatch({ control: form.control, name: 'priority' });
  const { data: users = [] } = useUsers(teamId || undefined);
  useEffect(() => {
    if (!form.getValues('teamId') && teams[0]) form.setValue('teamId', teams[0].id);
  }, [teams, form]);

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: (c) => {
        toast.success(t('cases.created', { caseNumber: c.caseNumber }));
        navigate(paths.case(c.id));
      },
      onError: (e) => {
        // Map server-side field errors back onto the form.
        if (isApiError(e))
          for (const fe of e.fieldErrors)
            form.setError(fe.field as keyof CreateCaseForm, { message: 'validation.invalid' });
        showError(e);
      },
    }),
  );

  return (
    <>
      <PageHeader
        title={t('cases.createTitle')}
        subtitle={t('cases.createSubtitle')}
        documentTitle={`${t('cases.createTitle')} · ${t('app.name')}`}
        breadcrumbs={[{ label: t('nav.cases'), href: paths.cases }, { label: t('cases.newCase') }]}
      />
      <SectionCard sx={{ maxWidth: 960 }}>
        <form noValidate onSubmit={onSubmit}>
          <FormSection title={t('cases.detailsSection')}>
            <FullWidth>
              <FormTextField
                control={form.control}
                name="title"
                label={t('cases.titleField')}
                required
              />
            </FullWidth>
            <FullWidth>
              <FormTextField
                control={form.control}
                name="description"
                label={t('cases.description')}
                required
                multiline
                minRows={4}
              />
            </FullWidth>
            <FormSelect
              control={form.control}
              name="priority"
              label={t('cases.priority')}
              required
              helperText={t('sla.targetHours', {
                hours: PRIORITY_META[priority ?? 'MEDIUM'].slaHours,
              })}
              options={PRIORITIES.map((p) => ({ value: p, label: t(`enums.priority.${p}`) }))}
            />
            <FormSelect
              control={form.control}
              name="category"
              label={t('cases.category')}
              required
              options={CASE_CATEGORIES.map((c) => ({ value: c, label: t(`enums.category.${c}`) }))}
            />
            <FormSelect
              control={form.control}
              name="channel"
              label={t('cases.channel')}
              required
              options={CHANNELS.map((c) => ({ value: c, label: t(`enums.channel.${c}`) }))}
            />
          </FormSection>
          <FormSection title={t('cases.customerSection')}>
            <Controller
              control={form.control}
              name="customerId"
              render={({ field, fieldState }) => {
                const options = customers.data?.content ?? [];
                return (
                  <Autocomplete
                    options={options}
                    loading={customers.isFetching}
                    filterOptions={(x) => x}
                    getOptionLabel={(o) => `${o.name} · ${o.customerNumber}`}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    value={options.find((o) => o.id === field.value) ?? null}
                    onChange={(_, v) => field.onChange(v?.id ?? '')}
                    onInputChange={(_, v, reason) => reason === 'input' && setCustomerQuery(v)}
                    renderInput={(p) => (
                      <TextField
                        {...p}
                        required
                        label={t('cases.customer')}
                        error={!!fieldState.error}
                        helperText={
                          fieldState.error
                            ? t('validation.required')
                            : t('customers.searchPlaceholder')
                        }
                      />
                    )}
                  />
                );
              }}
            />
          </FormSection>
          <FormSection title={t('cases.routingSection')}>
            <FormSelect
              control={form.control}
              name="teamId"
              label={t('cases.team')}
              required
              options={teams.map((x) => ({ value: x.id, label: x.name }))}
            />
            <FormSelect
              control={form.control}
              name="assigneeId"
              label={t('cases.assignee')}
              emptyLabel={t('cases.unassigned')}
              options={users.map((u) => ({ value: u.id, label: u.displayName }))}
            />
          </FormSection>
          <FormActions>
            <Button onClick={() => navigate(-1)}>{t('app.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={create.isPending}>
              {create.isPending ? t('app.saving') : t('cases.createTitle')}
            </Button>
          </FormActions>
        </form>
      </SectionCard>
    </>
  );
}
