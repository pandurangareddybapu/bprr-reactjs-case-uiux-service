import type { CaseDocument } from '@cm/domain';
import { useApi } from '@cm/query';
import { downloadBlob } from '@cm/ui-web';
import { useCallback } from 'react';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

/** Authorised download through the API (cookie session); no storage URLs are exposed. */
export function useDownloadDocument() {
  const api = useApi();
  const showError = useApiErrorToast();
  return useCallback(
    async (doc: CaseDocument) => {
      try {
        downloadBlob(await api.documents.download(doc.id), doc.fileName);
      } catch (e) {
        showError(e);
      }
    },
    [api, showError],
  );
}
