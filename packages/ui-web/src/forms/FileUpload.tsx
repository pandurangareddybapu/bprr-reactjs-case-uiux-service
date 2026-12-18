import { checkDocument, DOCUMENT_POLICY } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { formatBytes } from '@cm/shared-utils';
import { Box, Button, LinearProgress, Typography } from '@mui/material';
import { Upload } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';

export interface FileUploadProps {
  onFile: (file: File) => void;
  busy?: boolean;
  disabled?: boolean;
}

/** Drag-and-drop + keyboard-accessible file picker with client-side policy checks. */
export function FileUpload({ onFile, busy, disabled }: FileUploadProps) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const max = formatBytes(DOCUMENT_POLICY.maxSizeBytes, 0);

  const accept = (file: File | undefined) => {
    if (!file) return;
    const rejection = checkDocument({ sizeBytes: file.size, contentType: file.type });
    if (rejection === 'TOO_LARGE') return setError(t('documents.tooLarge', { size: max }));
    if (rejection === 'TYPE_NOT_ALLOWED') return setError(t('documents.typeNotAllowed'));
    setError(null);
    onFile(file);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled && !busy) accept(e.dataTransfer.files[0]);
  };

  return (
    <Box>
      <Box
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        sx={{
          border: '2px dashed',
          borderColor: error ? 'error.main' : dragging ? 'primary.main' : 'divider',
          bgcolor: dragging ? 'action.hover' : 'transparent',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          transition: 'border-color 150ms',
        }}
      >
        <Upload size={24} aria-hidden />
        <Typography variant="body1" sx={{ mt: 1 }}>
          {t('documents.dropHere')}
        </Typography>
        <Typography
          id={`${id}-hint`}
          variant="caption"
          sx={{ color: 'text.secondary', display: 'block', mb: 2 }}
        >
          {t('documents.maxSize', { size: max })}
        </Typography>
        <input
          ref={inputRef}
          id={id}
          type="file"
          hidden
          accept={DOCUMENT_POLICY.allowedContentTypes.join(',')}
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <Button
          variant="outlined"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || busy}
          aria-describedby={`${id}-hint`}
        >
          {busy ? t('documents.uploading') : t('documents.chooseFile')}
        </Button>
      </Box>
      {busy && <LinearProgress sx={{ mt: 2 }} aria-label={t('documents.uploading')} />}
      {error && (
        <Typography role="alert" variant="body2" sx={{ color: 'error.main', mt: 1 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
}
