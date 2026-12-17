import { ErrorState } from '@cm/ui-web';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { NotFound } from './Forbidden';

/** Route-level error boundary: user-safe message; technical details only in the console. */
export function RouteErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  console.error(error);
  return <ErrorState messageKey="errors.generic" onRetry={() => window.location.reload()} />;
}
