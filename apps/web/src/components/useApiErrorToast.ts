import { normalizeError } from '@cm/api-client';
import { useT } from '@cm/localization/react';
import { useToast } from '@cm/ui-web';
import { useCallback } from 'react';

/** Shows a translated, user-safe toast for any thrown error (with support reference). */
export function useApiErrorToast() {
  const t = useT();
  const toast = useToast();
  return useCallback(
    (error: unknown) => {
      const e = normalizeError(error);
      const ref = e.correlationId ? ` ${t('errors.reference', { id: e.correlationId })}` : '';
      toast.error(`${t(e.messageKey as Parameters<typeof t>[0])}${ref}`);
    },
    [t, toast],
  );
}
