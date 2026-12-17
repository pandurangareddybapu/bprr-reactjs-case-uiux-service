import { PERMISSIONS } from '@cm/auth-core';
import { useT } from '@cm/localization/react';
import { useCaseDocuments, useUploadDocument } from '@cm/query';
import {
  DocumentList,
  EmptyState,
  FileUpload,
  LoadingState,
  SectionCard,
  useToast,
} from '@cm/ui-web';
import { Stack } from '@mui/material';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useApiErrorToast } from '../../../components/useApiErrorToast';
import { useDownloadDocument } from './useDownloadDocument';

export function CaseDocumentsPanel({ caseId, editable }: { caseId: string; editable: boolean }) {
  const t = useT();
  const toast = useToast();
  const showError = useApiErrorToast();
  const { can } = useAuth();
  const docs = useCaseDocuments(caseId);
  const upload = useUploadDocument(caseId);
  const download = useDownloadDocument();
  return (
    <SectionCard title={t('cases.documents')}>
      <Stack sx={{ gap: 3 }}>
        {docs.isPending ? (
          <LoadingState inline />
        ) : docs.data?.length ? (
          <DocumentList
            documents={docs.data}
            onDownload={download}
            canDownload={can(PERMISSIONS.documentDownload)}
          />
        ) : (
          <EmptyState
            dense
            title={t('documents.emptyTitle')}
            description={t('documents.emptyBody')}
          />
        )}
        {editable && can(PERMISSIONS.documentUpload) && (
          <FileUpload
            busy={upload.isPending}
            onFile={(file) =>
              upload.mutate(
                { file, fileName: file.name },
                {
                  onSuccess: (d) => toast.success(t('documents.uploaded', { name: d.fileName })),
                  onError: showError,
                },
              )
            }
          />
        )}
      </Stack>
    </SectionCard>
  );
}
