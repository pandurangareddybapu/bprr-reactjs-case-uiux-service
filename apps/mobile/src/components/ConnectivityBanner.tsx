import { selectOnline, useAppSelector } from '@cm/state';
import { OfflineBanner } from '@cm/ui-native';

export function ConnectivityBanner() {
  const online = useAppSelector(selectOnline);
  return <OfflineBanner visible={!online} />;
}
