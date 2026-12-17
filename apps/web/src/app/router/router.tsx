import { PERMISSIONS, type Permission } from '@cm/auth-core';
import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { NotFound } from '../../components/Forbidden';
import { RouteErrorBoundary } from '../../components/RouteErrorBoundary';
import { AppLayout } from '../layouts/AppLayout';
import { RequireAuth, RequirePermission } from './guards';
import { paths } from './paths';

/**
 * Lazy, permission-guarded route: each feature is its own chunk, loaded on first
 * navigation (administration and other secondary screens never load for most users).
 */
function page(
  path: string,
  load: () => Promise<ComponentType>,
  permission?: Permission,
): RouteObject {
  return {
    path,
    lazy: async () => {
      const Page = await load();
      return {
        Component: permission
          ? () => (
              <RequirePermission permission={permission}>
                <Page />
              </RequirePermission>
            )
          : Page,
      };
    },
  };
}

const P = PERMISSIONS;

export const routes: RouteObject[] = [
  {
    path: paths.login,
    errorElement: <RouteErrorBoundary />,
    lazy: async () => ({ Component: (await import('../../features/auth')).LoginPage }),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Navigate to={paths.dashboard} replace /> },
      page(
        paths.dashboard,
        async () => (await import('../../features/dashboard')).DashboardPage,
        P.dashboardRead,
      ),
      page(
        paths.workQueue,
        async () => (await import('../../features/assignments')).WorkQueuePage,
        P.taskRead,
      ),
      page(
        paths.cases,
        async () => (await import('../../features/cases')).CaseListPage,
        P.caseRead,
      ),
      page(
        paths.newCase,
        async () => (await import('../../features/cases')).CaseCreatePage,
        P.caseCreate,
      ),
      page(
        '/cases/:caseId',
        async () => (await import('../../features/cases')).CaseDetailPage,
        P.caseRead,
      ),
      page(
        paths.customers,
        async () => (await import('../../features/customers')).CustomerSearchPage,
        P.customerRead,
      ),
      page(
        '/customers/:customerId',
        async () => (await import('../../features/customers')).CustomerProfilePage,
        P.customerRead,
      ),
      page(
        paths.documents,
        async () => (await import('../../features/documents')).DocumentsPage,
        P.documentDownload,
      ),
      page(paths.sla, async () => (await import('../../features/sla')).SlaMonitorPage, P.slaRead),
      page(
        paths.assignments,
        async () => (await import('../../features/assignments')).AssignmentsPage,
        P.assignmentRead,
      ),
      page(
        paths.workflows,
        async () => (await import('../../features/workflows')).WorkflowsPage,
        P.workflowRead,
      ),
      page(
        paths.notifications,
        async () => (await import('../../features/notifications')).NotificationsPage,
      ),
      page(
        paths.administration,
        async () => (await import('../../features/administration')).AdministrationPage,
        P.adminAccess,
      ),
      page(paths.settings, async () => (await import('../../features/settings')).SettingsPage),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
