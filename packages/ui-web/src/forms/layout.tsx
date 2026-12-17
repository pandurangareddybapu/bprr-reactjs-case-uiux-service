import { Box, Divider, Stack, Typography } from '@mui/material';
import { useId, type ReactNode } from 'react';

/** Groups related fields under a heading in a <fieldset> for assistive technology. */
export function FormSection({
  title,
  description,
  children,
  columns = 2,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  columns?: 1 | 2;
}) {
  const id = useId();
  return (
    <Box component="fieldset" aria-labelledby={id} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}>
      <Typography id={id} component="legend" variant="h5" sx={{ mb: description ? 0.5 : 3 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          {description}
        </Typography>
      )}
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', md: `repeat(${columns}, minmax(0, 1fr))` },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

/** Sticky-on-mobile action bar for forms. */
export function FormActions({ children }: { children: ReactNode }) {
  return (
    <>
      <Divider sx={{ my: 4 }} />
      <Stack direction="row" sx={{ justifyContent: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
        {children}
      </Stack>
    </>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <Typography
      id={id}
      role="alert"
      variant="caption"
      sx={{ color: 'error.main', display: 'block', mt: 0.5 }}
    >
      {message}
    </Typography>
  );
}

/** Full-width grid cell inside FormSection. */
export function FullWidth({ children }: { children: ReactNode }) {
  return <Box sx={{ gridColumn: '1 / -1' }}>{children}</Box>;
}
