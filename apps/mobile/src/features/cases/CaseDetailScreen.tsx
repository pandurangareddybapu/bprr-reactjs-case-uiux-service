import { canEditCase, PERMISSIONS } from '@cm/auth-core';
import { spacing } from '@cm/design-tokens';
import {
  availableTransitions,
  checkDocument,
  TRANSITIONS_REQUIRING_COMMENT,
  type CaseStatus,
} from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import {
  useAddComment,
  useApi,
  useAssignCase,
  useCase,
  useCaseActivities,
  useCaseDocuments,
  useTransitionCase,
  useUploadDocument,
} from '@cm/query';
import { formatBytes } from '@cm/shared-utils';
import {
  ActivityTimeline,
  BreachBanner,
  KeyValueRow,
  ListRow,
  NativeIcon,
  PriorityIndicator,
  Screen,
  SectionCard,
  SlaCountdown,
  StatusBadge,
  useTokens,
  WorkflowSteps,
} from '@cm/ui-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  Button,
  Dialog,
  HelperText,
  IconButton,
  Portal,
  Snackbar,
  Switch,
  Text,
  TextInput,
} from 'react-native-paper';
import { QueryState } from '../../components/QueryState';
import { openCustomer } from '../../navigation/routes';
import { downloadAndShare, pickDocument, takePhoto, type PickedFile } from '../../platform/files';
import { useAuth } from '../../services/AuthProvider';
import { commentDrafts } from '../../services/drafts';

export function CaseDetailScreen() {
  const t = useT();
  const f = useFormat();
  const tokens = useTokens();
  const api = useApi();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const { user, can, adapter } = useAuth();
  const query = useCase(id);
  const caseId = query.data?.id ?? id;
  const activities = useCaseActivities(query.data?.id);
  const docs = useCaseDocuments(query.data?.id);
  const transition = useTransitionCase(caseId);
  const assign = useAssignCase(caseId);
  const comment = useAddComment(caseId);
  const upload = useUploadDocument(caseId);
  const [target, setTarget] = useState<CaseStatus | null>(null);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [internal, setInternal] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Restore an offline draft (encrypted, time-limited) for this case.
  useEffect(() => {
    void commentDrafts.load(caseId).then((d) => {
      if (d) {
        setNote(d);
        setToast(t('cases.draftRestored'));
      }
    });
  }, [caseId, t]);
  useEffect(() => {
    const h = setTimeout(() => void commentDrafts.save(caseId, note), 600);
    return () => clearTimeout(h);
  }, [caseId, note]);

  const fail = () => setToast(t('errors.generic'));
  const doUpload = async (picked: PickedFile | null) => {
    if (!picked) return;
    const rejection = checkDocument({ sizeBytes: picked.size, contentType: picked.type });
    if (rejection)
      return setToast(
        rejection === 'TOO_LARGE'
          ? t('documents.tooLarge', { size: '10 MB' })
          : t('documents.typeNotAllowed'),
      );
    upload.mutate(
      { file: picked.part, fileName: picked.name },
      { onSuccess: (d) => setToast(t('documents.uploaded', { name: d.fileName })), onError: fail },
    );
  };

  return (
    <QueryState query={query}>
      {(item) => {
        const editable = canEditCase(user, item);
        const options = editable ? availableTransitions(item.status, item.allowedTransitions) : [];
        const needsReason = !!target && TRANSITIONS_REQUIRING_COMMENT.has(target);
        return (
          <>
            <Stack.Screen options={{ title: item.caseNumber }} />
            <Screen
              refreshing={query.isRefetching}
              onRefresh={() => void query.refetch()}
              safeBottom
            >
              <BreachBanner sla={item} />
              <View style={{ gap: spacing.sm }}>
                <Text variant="titleLarge" accessibilityRole="header">
                  {item.title}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: spacing.sm,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <StatusBadge status={item.status} />
                  <PriorityIndicator priority={item.priority} />
                </View>
                <SlaCountdown sla={item} />
              </View>

              <SectionCard title={t('cases.workflow')}>
                <WorkflowSteps status={item.status} />
                {options.map((s) => (
                  <Button
                    key={s}
                    mode={s === 'RESOLVED' ? 'contained' : 'outlined'}
                    onPress={() => {
                      setReason('');
                      setTarget(s);
                    }}
                    contentStyle={{ minHeight: 44 }}
                  >
                    {t('cases.transition', { status: t(`enums.caseStatus.${s}`) })}
                  </Button>
                ))}
              </SectionCard>

              <SectionCard title={t('cases.detailsSection')} flush>
                <View style={{ paddingHorizontal: spacing.lg }}>
                  <KeyValueRow
                    label={t('cases.customer')}
                    value={
                      <Button compact onPress={() => openCustomer(item.customerId)}>
                        {item.customerName}
                      </Button>
                    }
                  />
                  <KeyValueRow
                    label={t('cases.assignee')}
                    value={item.assigneeName ?? t('cases.unassigned')}
                  />
                  <KeyValueRow label={t('cases.team')} value={item.teamName} />
                  <KeyValueRow
                    label={t('cases.category')}
                    value={t(`enums.category.${item.category}`)}
                  />
                  <KeyValueRow label={t('cases.createdAt')} value={f.dateTime(item.createdAt)} />
                  <KeyValueRow label={t('cases.dueAt')} value={f.dateTime(item.dueAt)} last />
                </View>
                <Text variant="bodyMedium" style={{ padding: spacing.lg }}>
                  {item.description}
                </Text>
                {!item.assigneeId && editable && user && (
                  <Button
                    mode="contained-tonal"
                    style={{ margin: spacing.lg }}
                    loading={assign.isPending}
                    onPress={() =>
                      assign.mutate({ teamId: item.teamId, assigneeId: user.id }, { onError: fail })
                    }
                  >
                    {t('cases.assignToMe')}
                  </Button>
                )}
              </SectionCard>

              <SectionCard title={t('cases.documents')} flush>
                {(docs.data ?? []).map((d) => (
                  <ListRow
                    key={d.id}
                    title={d.fileName}
                    subtitle={`${formatBytes(d.sizeBytes)} · ${f.relative(d.uploadedAt)}`}
                    accessibilityLabel={`${t('documents.download')} ${d.fileName}`}
                    onPress={
                      can(PERMISSIONS.documentDownload)
                        ? () =>
                            void adapter
                              .getAccessToken()
                              .then((tok) =>
                                downloadAndShare(api.documents.contentUrl(d.id), d.fileName, tok),
                              )
                              .catch(fail)
                        : undefined
                    }
                    right={
                      <NativeIcon name="download" size={18} color={tokens.colors.textSecondary} />
                    }
                  />
                ))}
                {editable && can(PERMISSIONS.documentUpload) && (
                  <View style={{ flexDirection: 'row', gap: spacing.sm, padding: spacing.lg }}>
                    <Button
                      icon="camera"
                      mode="outlined"
                      onPress={() => void takePhoto().then(doUpload)}
                      disabled={upload.isPending}
                    >
                      {t('documents.takePhoto')}
                    </Button>
                    <Button
                      icon="paperclip"
                      mode="outlined"
                      onPress={() => void pickDocument().then(doUpload)}
                      loading={upload.isPending}
                      disabled={upload.isPending}
                    >
                      {t('documents.chooseFile')}
                    </Button>
                  </View>
                )}
              </SectionCard>

              <SectionCard title={t('cases.timeline')}>
                {can(PERMISSIONS.caseComment) && item.status !== 'CLOSED' && (
                  <View style={{ gap: spacing.sm }}>
                    <TextInput
                      mode="outlined"
                      label={t('cases.addComment')}
                      placeholder={t('cases.commentPlaceholder')}
                      value={note}
                      onChangeText={setNote}
                      multiline
                      maxLength={2000}
                      testID="comment-input"
                    />
                    {commentDrafts.enabled && note.length > 0 && (
                      <HelperText type="info">{t('cases.draftSaved')}</HelperText>
                    )}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: spacing.sm,
                          flex: 1,
                        }}
                      >
                        <Switch
                          value={internal}
                          onValueChange={setInternal}
                          accessibilityLabel={t('cases.internalNote')}
                        />
                        <Text variant="bodySmall" style={{ flex: 1 }}>
                          {t('cases.internalNote')}
                        </Text>
                      </View>
                      <IconButton
                        icon="send"
                        mode="contained"
                        accessibilityLabel={t('cases.postComment')}
                        disabled={!note.trim() || comment.isPending}
                        onPress={() =>
                          comment.mutate(
                            { body: note.trim(), internal },
                            {
                              onSuccess: () => {
                                setNote('');
                                void commentDrafts.remove(caseId);
                              },
                              onError: () => setToast(t('app.offline')),
                            },
                          )
                        }
                      />
                    </View>
                  </View>
                )}
                <ActivityTimeline items={activities.data ?? []} />
              </SectionCard>
            </Screen>

            <Portal>
              <Dialog visible={!!target} onDismiss={() => setTarget(null)}>
                <Dialog.Title>{t('cases.transitionTitle')}</Dialog.Title>
                <Dialog.Content style={{ gap: spacing.sm }}>
                  <Text>
                    {target
                      ? t('cases.transition', { status: t(`enums.caseStatus.${target}`) })
                      : ''}
                  </Text>
                  <TextInput
                    mode="outlined"
                    label={t('cases.transitionComment')}
                    value={reason}
                    onChangeText={setReason}
                    multiline
                  />
                  {needsReason && !reason.trim() && (
                    <HelperText type="error">{t('validation.required')}</HelperText>
                  )}
                </Dialog.Content>
                <Dialog.Actions>
                  <Button onPress={() => setTarget(null)}>{t('app.cancel')}</Button>
                  <Button
                    loading={transition.isPending}
                    disabled={(needsReason && !reason.trim()) || transition.isPending}
                    onPress={() =>
                      target &&
                      transition.mutate(
                        { targetStatus: target, comment: reason.trim() || undefined },
                        {
                          onSuccess: () => {
                            setTarget(null);
                            setToast(t('cases.updated'));
                          },
                          onError: fail,
                        },
                      )
                    }
                  >
                    {t('app.confirm')}
                  </Button>
                </Dialog.Actions>
              </Dialog>
              <Snackbar visible={!!toast} onDismiss={() => setToast(null)} duration={3500}>
                {toast ?? ''}
              </Snackbar>
            </Portal>
          </>
        );
      }}
    </QueryState>
  );
}
