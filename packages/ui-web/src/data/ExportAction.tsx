import { useT } from '@cm/localization/react';
import { Button } from '@mui/material';
import { Download } from 'lucide-react';
import { useState } from 'react';

/** Triggers a browser download of server-generated content (export is audited server-side). */
export function ExportAction({
  fileName,
  load,
  onError,
}: {
  fileName: string;
  load: () => Promise<string | Blob>;
  onError?: (e: unknown) => void;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const content = await load();
      const blob =
        content instanceof Blob ? content : new Blob([content], { type: 'text/csv;charset=utf-8' });
      downloadBlob(blob, fileName);
    } catch (e) {
      onError?.(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<Download size={16} aria-hidden />}
      onClick={run}
      disabled={busy}
    >
      {busy ? t('cases.exporting') : t('cases.export')}
    </Button>
  );
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
