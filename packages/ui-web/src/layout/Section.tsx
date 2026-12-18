import { Box, Paper, Stack, Typography, type SxProps, type Theme } from '@mui/material';
import { useId, type ReactNode } from 'react';

export interface SectionCardProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  /** Remove inner padding (tables, lists). */
  flush?: boolean;
  sx?: SxProps<Theme>;
  headingLevel?: 'h2' | 'h3';
}

/** Titled surface used for every panel; renders a labelled <section>. */
export function SectionCard({
  title,
  description,
  actions,
  children,
  flush,
  sx,
  headingLevel = 'h2',
}: SectionCardProps) {
  const id = useId();
  return (
    <Paper
      component="section"
      aria-labelledby={title ? id : undefined}
      sx={{ borderRadius: 3, overflow: 'hidden', ...sx }}
    >
      {(title || actions) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            px: 4,
            pt: 4,
            pb: flush ? 3 : 0,
          }}
        >
          <Box>
            {title && (
              <Typography id={id} variant="h5" component={headingLevel}>
                {title}
              </Typography>
            )}
            {description && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {description}
              </Typography>
            )}
          </Box>
          {actions && (
            <Stack direction="row" sx={{ gap: 1 }}>
              {actions}
            </Stack>
          )}
        </Box>
      )}
      <Box sx={{ p: flush ? 0 : 4 }}>{children}</Box>
    </Paper>
  );
}

/** Main + side panel layout that stacks below the `lg` breakpoint. */
export function SplitLayout({
  main,
  side,
  sideWidth = 380,
}: {
  main: ReactNode;
  side: ReactNode;
  sideWidth?: number;
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: '1fr', lg: `minmax(0, 1fr) ${sideWidth}px` },
        alignItems: 'start',
      }}
    >
      <Stack sx={{ gap: 4, minWidth: 0 }}>{main}</Stack>
      <Stack sx={{ gap: 4, minWidth: 0 }}>{side}</Stack>
    </Box>
  );
}

/** Responsive auto-fit grid for KPI cards and widgets. */
export function ResponsiveGrid({
  children,
  min = 220,
  gap = 4,
}: {
  children: ReactNode;
  min?: number;
  gap?: number;
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap,
        gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))`,
      }}
    >
      {children}
    </Box>
  );
}

export function KeyValueList({
  items,
  columns = 2,
}: {
  items: { label: string; value: ReactNode }[];
  columns?: 1 | 2 | 3;
}) {
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gap: 3,
        gridTemplateColumns: { xs: '1fr', sm: `repeat(${columns}, minmax(0, 1fr))` },
      }}
    >
      {items.map((item) => (
        <Box key={item.label} sx={{ minWidth: 0 }}>
          <Typography
            component="dt"
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}
          >
            {item.label}
          </Typography>
          <Typography component="dd" variant="body1" sx={{ m: 0, overflowWrap: 'anywhere' }}>
            {item.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
