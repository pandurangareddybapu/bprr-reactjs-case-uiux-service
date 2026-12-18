import { useT } from '@cm/localization/react';
import { useQueryClient } from '@cm/query';
import { selectAuthStatus, sessionActions, useAppDispatch, useAppSelector } from '@cm/state';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { paths } from '../app/router/paths';

/** Clear, non-dismissable expired-session experience; returns the user where they were. */
export function SessionExpiredDialog() {
  const t = useT();
  const status = useAppSelector(selectAuthStatus);
  const dispatch = useAppDispatch();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const open = status === 'expired';
  return (
    <Dialog
      open={open}
      aria-labelledby="session-expired-title"
      aria-describedby="session-expired-body"
    >
      <DialogTitle id="session-expired-title">{t('auth.signIn')}</DialogTitle>
      <DialogContent>
        <DialogContentText id="session-expired-body">{t('auth.sessionExpired')}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          autoFocus
          onClick={() => {
            qc.clear();
            dispatch(sessionActions.authStatusChanged('unauthenticated'));
            navigate(
              `${paths.login}?returnTo=${encodeURIComponent(location.pathname + location.search)}`,
            );
          }}
        >
          {t('auth.signIn')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
