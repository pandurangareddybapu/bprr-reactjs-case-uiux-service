import { normalizeError } from '@cm/api-client';
import { useT } from '@cm/localization/react';
import { FormTextField } from '@cm/ui-web';
import { loginSchema, type LoginForm } from '@cm/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { LogIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { config } from '../../../app/bootstrap/config';
import { useAuth } from '../../../app/providers/AuthProvider';
import { paths } from '../../../app/router/paths';

/** Only allow same-site relative return paths (prevents open redirects). */
function safeReturnTo(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : paths.dashboard;
}

export function LoginPage() {
  const t = useT();
  const { signIn, status } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  useEffect(() => {
    document.title = `${t('auth.signIn')} · ${t('app.name')}`;
  }, [t]);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await signIn(values, returnTo);
      navigate(returnTo, { replace: true });
    } catch (e) {
      const err = normalizeError(e);
      setError(
        err.kind === 'unauthorized'
          ? t('auth.invalidCredentials')
          : t(err.messageKey as Parameters<typeof t>[0]),
      );
    }
  });

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
        p: 4,
      }}
    >
      <Paper sx={{ width: '100%', maxWidth: 420, p: { xs: 6, sm: 8 }, borderRadius: 4 }}>
        <Stack sx={{ gap: 1, mb: 6, alignItems: 'flex-start' }}>
          <Box
            aria-hidden
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              mb: 3,
            }}
          >
            CM
          </Box>
          <Typography variant="h1" sx={{ fontSize: 26 }}>
            {t('auth.welcome')}
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {t('auth.subtitle')}
          </Typography>
        </Stack>
        {config.bffLoginUrl ? (
          <Button
            fullWidth
            size="large"
            variant="contained"
            startIcon={<LogIn size={18} />}
            onClick={() => void signIn({ username: '', password: '' }, returnTo)}
          >
            {t('auth.signIn')}
          </Button>
        ) : (
          <Box
            component="form"
            noValidate
            onSubmit={onSubmit}
            sx={{ display: 'grid', gap: 4 }}
            aria-describedby={error ? 'login-error' : undefined}
          >
            {error && (
              <Alert id="login-error" severity="error" role="alert">
                {error}
              </Alert>
            )}
            <FormTextField
              control={control}
              name="username"
              label={t('auth.username')}
              autoComplete="username"
              required
              autoFocus
            />
            <FormTextField
              control={control}
              name="password"
              label={t('auth.password')}
              type="password"
              autoComplete="current-password"
              required
            />
            <Button
              type="submit"
              fullWidth
              size="large"
              variant="contained"
              disabled={formState.isSubmitting}
            >
              {formState.isSubmitting ? t('auth.signingIn') : t('auth.signIn')}
            </Button>
          </Box>
        )}
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 4 }}>
          {config.apiMode === 'mock' ? t('auth.demoAccounts') : t('auth.ssoHint')}
        </Typography>
      </Paper>
    </Box>
  );
}
