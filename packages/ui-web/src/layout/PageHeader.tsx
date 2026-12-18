import { Box, Breadcrumbs as MuiBreadcrumbs, Link, Stack, Typography } from '@mui/material';
import { ChevronRight } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useLinkComponent } from './LinkContext';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const LinkComponent = useLinkComponent();
  return (
    <MuiBreadcrumbs
      aria-label="Breadcrumb"
      separator={<ChevronRight size={14} aria-hidden />}
      sx={{ fontSize: 13 }}
    >
      {items.map((c, i) =>
        c.href && i < items.length - 1 ? (
          <Link key={c.label} component={LinkComponent} href={c.href} color="text.secondary">
            {c.label}
          </Link>
        ) : (
          <Typography
            key={c.label}
            variant="body2"
            sx={{ color: 'text.primary' }}
            aria-current={i === items.length - 1 ? 'page' : undefined}
          >
            {c.label}
          </Typography>
        ),
      )}
    </MuiBreadcrumbs>
  );
}

export interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
  meta?: ReactNode;
  /** Sets document.title (page titles are a WCAG 2.4.2 requirement). */
  documentTitle?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
  meta,
  documentTitle,
}: PageHeaderProps) {
  useEffect(() => {
    if (documentTitle !== undefined) document.title = documentTitle;
  }, [documentTitle]);
  return (
    <Stack component="header" sx={{ gap: 2, mb: 6 }}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 3,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h1"
            sx={{ fontSize: { xs: 22, sm: 28 }, lineHeight: { xs: '30px', sm: '36px' } }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1 }}>
              {subtitle}
            </Typography>
          )}
          {meta && (
            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
              {meta}
            </Box>
          )}
        </Box>
        {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>{actions}</Box>}
      </Box>
    </Stack>
  );
}
