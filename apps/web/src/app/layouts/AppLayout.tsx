import { visibleNavItems } from '@cm/auth-core';
import { useT } from '@cm/localization/react';
import { useNotifications } from '@cm/query';
import {
  preferencesActions,
  selectSidebarCollapsed,
  useAppDispatch,
  useAppSelector,
} from '@cm/state';
import { AppShell, Brand, Icon, LinkProvider, type NavEntry } from '@cm/ui-web';
import { useMemo } from 'react';
import { Outlet, useLocation } from 'react-router';
import { GlobalSearch } from '../../components/GlobalSearch';
import { NotificationBell } from '../../components/NotificationBell';
import { OfflineBanner } from '../../components/OfflineBanner';
import { RouterLink } from '../../components/RouterLink';
import { SessionExpiredDialog } from '../../components/SessionExpiredDialog';
import { UserMenu } from '../../components/UserMenu';
import { useAuth } from '../providers/AuthProvider';
import { NAV_PATHS, navIdForPath } from '../router/paths';

/** Authenticated application layout: responsive shell + permission-aware navigation. */
export function AppLayout() {
  const t = useT();
  const { user } = useAuth();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector(selectSidebarCollapsed);
  const { data: notifications = [] } = useNotifications();
  const unread = notifications.filter((n) => !n.read).length;

  const nav = useMemo<NavEntry[]>(
    () =>
      visibleNavItems(user?.permissions ?? []).map((item) => ({
        id: item.id,
        label: t(item.labelKey),
        href: NAV_PATHS[item.id],
        icon: <Icon name={item.id === 'administration' ? 'administration' : item.id} size={20} />,
        group: item.group,
        badge: item.id === 'notifications' ? unread : undefined,
      })),
    [user, t, unread],
  );

  return (
    <LinkProvider value={RouterLink}>
      <AppShell
        brand={<Brand name={t('app.name')} collapsed={collapsed} />}
        nav={nav}
        groupLabels={{ work: t('nav.cases'), monitor: t('nav.sla'), system: t('nav.settings') }}
        activeId={navIdForPath(location.pathname)}
        collapsed={collapsed}
        onToggleCollapsed={() => dispatch(preferencesActions.toggleSidebar())}
        search={<GlobalSearch />}
        actions={
          <>
            <NotificationBell />
            <UserMenu />
          </>
        }
        banner={<OfflineBanner />}
      >
        <Outlet />
      </AppShell>
      <SessionExpiredDialog />
    </LinkProvider>
  );
}
