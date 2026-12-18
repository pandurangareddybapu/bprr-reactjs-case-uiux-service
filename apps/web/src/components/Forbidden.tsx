import { useT } from '@cm/localization/react';
import { EmptyState } from '@cm/ui-web';
import { Button } from '@mui/material';
import { ShieldX } from 'lucide-react';
import { Link } from 'react-router';
import { paths } from '../app/router/paths';

export function Forbidden() {
  const t = useT();
  return (
    <EmptyState
      titleComponent="h1"
      icon={<ShieldX size={24} />}
      title={t('auth.forbiddenTitle')}
      description={t('auth.forbiddenBody')}
      action={
        <Button component={Link} to={paths.dashboard} variant="outlined">
          {t('errors.goHome')}
        </Button>
      }
    />
  );
}

export function NotFound() {
  const t = useT();
  return (
    <EmptyState
      titleComponent="h1"
      title={t('errors.pageTitle')}
      description={t('errors.pageBody')}
      action={
        <Button component={Link} to={paths.dashboard} variant="outlined">
          {t('errors.goHome')}
        </Button>
      }
    />
  );
}
