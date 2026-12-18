import { useT } from '@cm/localization/react';
import { Badge, Box, Button, Chip, Collapse, Paper, Stack } from '@mui/material';
import { Funnel, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export interface ActiveFilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

/**
 * Search + collapsible filter panel + removable chips. Filter controls are
 * supplied by the feature; the pattern (layout, a11y, chips) is shared.
 */
export function FilterBar({
  search,
  filters,
  chips,
  actions,
  onClearAll,
}: {
  search: ReactNode;
  filters?: ReactNode;
  chips: ActiveFilterChip[];
  actions?: ReactNode;
  onClearAll?: () => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(chips.length > 0);
  return (
    <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} sx={{ gap: 2, alignItems: { md: 'center' } }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>{search}</Box>
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          {filters && (
            <Button
              variant={open ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              startIcon={<Funnel size={16} aria-hidden />}
            >
              <Badge
                badgeContent={chips.length}
                color="secondary"
                sx={{ '& .MuiBadge-badge': { right: -12 } }}
              >
                {t('cases.filters')}
              </Badge>
            </Button>
          )}
          {actions}
        </Stack>
      </Stack>
      {filters && (
        <Collapse in={open}>
          <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', pt: 3 }}>
            {filters}
          </Stack>
        </Collapse>
      )}
      {chips.length > 0 && (
        <Stack
          direction="row"
          aria-label={t('cases.activeFilters', { count: chips.length })}
          sx={{ gap: 1, flexWrap: 'wrap', pt: 3, alignItems: 'center' }}
        >
          {chips.map((c) => (
            <Chip
              key={c.key}
              label={c.label}
              onDelete={c.onRemove}
              size="small"
              deleteIcon={<X size={14} aria-label={`${t('app.clear')} ${c.label}`} />}
            />
          ))}
          {onClearAll && (
            <Button size="small" onClick={onClearAll}>
              {t('cases.clearFilters')}
            </Button>
          )}
        </Stack>
      )}
    </Paper>
  );
}
