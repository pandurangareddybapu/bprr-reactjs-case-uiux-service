import { spacing } from '@cm/design-tokens';
import { PRIORITIES, CASE_CATEGORIES } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useCreateCase, useTeams } from '@cm/query';
import { FormSegmented, FormTextField, Screen } from '@cm/ui-native';
import { createCaseSchema, type CreateCaseForm, type CreateCasePayload } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Button, Chip, HelperText, Text } from 'react-native-paper';

export function CaseCreateScreen() {
  const t = useT();
  const { customerId = '' } = useLocalSearchParams<{ customerId?: string }>();
  const create = useCreateCase();
  const { data: teams = [] } = useTeams();
  const form = useForm<CreateCaseForm, unknown, CreateCasePayload>({
    resolver: zodResolver(createCaseSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      category: 'GENERAL',
      channel: 'MOBILE',
      customerId,
      teamId: '',
      tags: [],
    },
  });
  useEffect(() => {
    if (!form.getValues('teamId') && teams[0]) form.setValue('teamId', teams[0].id);
  }, [teams, form]);

  const submit = form.handleSubmit((v) =>
    create.mutate(v, {
      onSuccess: (c) => router.replace({ pathname: '/cases/[id]', params: { id: c.id } }),
    }),
  );
  return (
    <Screen safeBottom>
      <FormTextField control={form.control} name="title" label={t('cases.titleField')} />
      <FormTextField
        control={form.control}
        name="description"
        label={t('cases.description')}
        multiline
        numberOfLines={4}
      />
      <FormSegmented
        control={form.control}
        name="priority"
        label={t('cases.priority')}
        options={PRIORITIES.map((p) => ({ value: p, label: t(`enums.priority.${p}`) }))}
      />
      <Controller
        control={form.control}
        name="category"
        render={({ field }) => (
          <View style={{ gap: spacing.xs }}>
            <Text variant="labelLarge">{t('cases.category')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {CASE_CATEGORIES.map((c) => (
                <Chip
                  key={c}
                  selected={field.value === c}
                  onPress={() => field.onChange(c)}
                  accessibilityState={{ selected: field.value === c }}
                >
                  {t(`enums.category.${c}`)}
                </Chip>
              ))}
            </View>
          </View>
        )}
      />
      <Controller
        control={form.control}
        name="teamId"
        render={({ field }) => (
          <View style={{ gap: spacing.xs }}>
            <Text variant="labelLarge">{t('cases.team')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {teams.map((x) => (
                <Chip
                  key={x.id}
                  selected={field.value === x.id}
                  onPress={() => field.onChange(x.id)}
                >
                  {x.name}
                </Chip>
              ))}
            </View>
          </View>
        )}
      />
      {form.formState.errors.customerId && (
        <HelperText type="error">
          {t('cases.customer')}: {t('validation.required')}
        </HelperText>
      )}
      <Button
        mode="contained"
        onPress={() => void submit()}
        loading={create.isPending}
        disabled={create.isPending}
        contentStyle={{ minHeight: 48 }}
      >
        {t('cases.createTitle')}
      </Button>
    </Screen>
  );
}
