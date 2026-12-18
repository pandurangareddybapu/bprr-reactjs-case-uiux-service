import { useT } from '@cm/localization/react';
import { selectSavedViews, useAppDispatch, useAppSelector, workspaceActions } from '@cm/state';
import { savedViewNameSchema } from '@cm/validation';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  TextField,
} from '@mui/material';
import { Bookmark, Trash } from 'lucide-react';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '../../../app/router/paths';

/** Saved, shareable case searches (stored as URL query strings — no PII). */
export function SavedViews({ currentSearch }: { currentSearch: string }) {
  const t = useT();
  const views = useAppSelector(selectSavedViews);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const id = useId();
  const valid = savedViewNameSchema.safeParse(name).success;

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Bookmark size={16} aria-hidden />}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-controls={anchor ? id : undefined}
        aria-expanded={!!anchor}
      >
        {t('cases.savedViews')}
      </Button>
      <Menu id={id} anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {views.length === 0 && <MenuItem disabled>{t('cases.noSavedViews')}</MenuItem>}
        {views.map((v) => (
          <MenuItem
            key={v.id}
            onClick={() => {
              setAnchor(null);
              navigate(`${paths.cases}${v.query ? `?${v.query}` : ''}`);
            }}
            sx={{ gap: 2 }}
          >
            <ListItemText primary={v.name} />
            <IconButton
              size="small"
              edge="end"
              aria-label={`${t('app.delete')} ${v.name}`}
              onClick={(e) => {
                e.stopPropagation();
                dispatch(workspaceActions.deleteView(v.id));
              }}
            >
              <Trash size={16} />
            </IconButton>
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            setName('');
            setNaming(true);
          }}
        >
          {t('cases.saveView')}
        </MenuItem>
      </Menu>
      <Dialog
        open={naming}
        onClose={() => setNaming(false)}
        aria-labelledby={`${id}-title`}
        fullWidth
        maxWidth="xs"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            dispatch(workspaceActions.saveView(name, currentSearch));
            setNaming(false);
          }}
        >
          <DialogTitle id={`${id}-title`}>{t('cases.saveView')}</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              label={t('cases.viewName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ mt: 1 }}
              slotProps={{ htmlInput: { maxLength: 40 } }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setNaming(false)}>{t('app.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={!valid}>
              {t('app.save')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
