import { useT } from '@cm/localization/react';
import { selectOnline, useAppSelector } from '@cm/state';
import { Alert } from '@mui/material';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const t = useT();
  const online = useAppSelector(selectOnline);
  if (online) return null;
  return (
    <Alert
      severity="warning"
      icon={<WifiOff size={18} />}
      square
      sx={{ borderRadius: 0 }}
      role="status"
    >
      {t('app.offline')}
    </Alert>
  );
}
