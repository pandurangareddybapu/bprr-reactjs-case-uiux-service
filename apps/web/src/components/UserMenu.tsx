import { localeNames, SUPPORTED_LOCALES } from '@cm/localization';
import { useT } from '@cm/localization/react';
import {
  preferencesActions,
  selectColorModePreference,
  selectLocale,
  useAppDispatch,
  useAppSelector,
} from '@cm/state';
import { UserAvatar, visuallyHidden } from '@cm/ui-web';
import {
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { LogOut, Monitor, Moon, Settings, Sun } from 'lucide-react';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../app/providers/AuthProvider';
import { paths } from '../app/router/paths';

export function UserMenu() {
  const t = useT();
  const { user, signOut } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const colorMode = useAppSelector(selectColorModePreference);
  const locale = useAppSelector(selectLocale);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const id = useId();
  if (!user) return null;
  return (
    <>
      <IconButton
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-controls={anchor ? id : undefined}
        aria-expanded={!!anchor}
      >
        <UserAvatar name={user.displayName} />
        {/* Name from content (not aria-label) so visible initials never conflict with it. */}
        <Box component="span" sx={visuallyHidden}>
          {t('nav.userMenu')}: {user.displayName}
        </Box>
      </IconButton>
      <Menu
        id={id}
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ px: 4, py: 2, minWidth: 260 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {user.displayName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {user.roles.map((r) => t(`enums.role.${r}`)).join(', ')}
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ px: 4, py: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }} id={`${id}-theme`}>
            {t('settings.theme')}
          </Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            fullWidth
            value={colorMode}
            onChange={(_, v) => v && dispatch(preferencesActions.setColorMode(v))}
            aria-labelledby={`${id}-theme`}
            sx={{ mt: 1 }}
          >
            <ToggleButton value="light" aria-label={t('settings.light')}>
              <Sun size={16} />
            </ToggleButton>
            <ToggleButton value="system" aria-label={t('settings.system')}>
              <Monitor size={16} />
            </ToggleButton>
            <ToggleButton value="dark" aria-label={t('settings.dark')}>
              <Moon size={16} />
            </ToggleButton>
          </ToggleButtonGroup>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mt: 2 }}
            id={`${id}-lang`}
          >
            {t('settings.language')}
          </Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            fullWidth
            value={locale}
            onChange={(_, v) => v && dispatch(preferencesActions.setLocale(v))}
            aria-labelledby={`${id}-lang`}
            sx={{ mt: 1 }}
          >
            {SUPPORTED_LOCALES.map((l) => (
              <ToggleButton key={l} value={l} lang={l}>
                {localeNames[l]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            navigate(paths.settings);
          }}
        >
          <ListItemIcon>
            <Settings size={18} />
          </ListItemIcon>
          {t('nav.settings')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            void signOut().then(() => navigate(paths.login));
          }}
        >
          <ListItemIcon>
            <LogOut size={18} />
          </ListItemIcon>
          {t('auth.signOut')}
        </MenuItem>
      </Menu>
    </>
  );
}
