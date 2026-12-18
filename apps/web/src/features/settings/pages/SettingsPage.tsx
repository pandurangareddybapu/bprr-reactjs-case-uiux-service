import { localeNames, SUPPORTED_LOCALES } from '@cm/localization';
import { useT } from '@cm/localization/react';
import {
  preferencesActions,
  selectPreferences,
  useAppDispatch,
  useAppSelector,
  workspaceActions,
} from '@cm/state';
import { PageHeader, SectionCard } from '@cm/ui-web';
import {
  Box,
  Button,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material';
import { config } from '../../../app/bootstrap/config';
import { webPersistence } from '../../../app/store/store';

export function SettingsPage() {
  const t = useT();
  const prefs = useAppSelector(selectPreferences);
  const dispatch = useAppDispatch();
  const radio = (
    id: string,
    label: string,
    value: string,
    options: { value: string; label: string }[],
    onChange: (v: string) => void,
  ) => (
    <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
      <FormLabel component="legend" id={id} sx={{ fontWeight: 600, mb: 1 }}>
        {label}
      </FormLabel>
      <RadioGroup row aria-labelledby={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <FormControlLabel key={o.value} value={o.value} control={<Radio />} label={o.label} />
        ))}
      </RadioGroup>
    </Box>
  );
  return (
    <>
      <PageHeader
        title={t('settings.title')}
        documentTitle={`${t('settings.title')} · ${t('app.name')}`}
      />
      <Stack sx={{ gap: 4, maxWidth: 720 }}>
        <SectionCard title={t('settings.appearance')}>
          <Stack sx={{ gap: 4 }}>
            {radio(
              'theme',
              t('settings.theme'),
              prefs.colorMode,
              [
                { value: 'light', label: t('settings.light') },
                { value: 'dark', label: t('settings.dark') },
                { value: 'system', label: t('settings.system') },
              ],
              (v) => dispatch(preferencesActions.setColorMode(v as 'light')),
            )}
            {radio(
              'language',
              t('settings.language'),
              prefs.locale,
              SUPPORTED_LOCALES.map((l) => ({ value: l, label: localeNames[l] })),
              (v) => dispatch(preferencesActions.setLocale(v as 'en')),
            )}
            {radio(
              'density',
              t('settings.density'),
              prefs.tableDensity,
              [
                { value: 'compact', label: t('settings.compact') },
                { value: 'standard', label: t('settings.standard') },
                { value: 'comfortable', label: t('settings.comfortable') },
              ],
              (v) => dispatch(preferencesActions.setTableDensity(v as 'compact')),
            )}
          </Stack>
        </SectionCard>
        <SectionCard title={t('settings.about')}>
          <Typography variant="body2" sx={{ mb: 3 }}>
            {t('settings.version', { version: config.version })} · API: {config.apiMode}
          </Typography>
          <Button
            variant="outlined"
            color="error"
            onClick={() => {
              void webPersistence.clear?.();
              dispatch(workspaceActions.clearWorkspace());
            }}
          >
            {t('settings.clearLocalData')}
          </Button>
        </SectionCard>
      </Stack>
    </>
  );
}
