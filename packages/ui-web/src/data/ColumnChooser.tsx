import { useT } from '@cm/localization/react';
import { Button, Checkbox, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { Columns3 } from 'lucide-react';
import { useId, useState } from 'react';

export function ColumnChooser({
  columns,
  hidden,
  onToggle,
}: {
  columns: { id: string; label: string }[];
  hidden: string[];
  onToggle: (id: string) => void;
}) {
  const t = useT();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Columns3 size={16} aria-hidden />}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-controls={anchor ? id : undefined}
        aria-expanded={!!anchor}
      >
        {t('cases.columns')}
      </Button>
      <Menu id={id} anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {columns.map((c) => {
          const visible = !hidden.includes(c.id);
          return (
            <MenuItem
              key={c.id}
              onClick={() => onToggle(c.id)}
              role="menuitemcheckbox"
              aria-checked={visible}
            >
              <ListItemIcon>
                <Checkbox
                  size="small"
                  checked={visible}
                  tabIndex={-1}
                  disableRipple
                  sx={{ p: 0 }}
                />
              </ListItemIcon>
              <ListItemText primary={c.label} />
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
