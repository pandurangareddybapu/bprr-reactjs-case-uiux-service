import type { CaseManagementApi } from '@cm/api-client';
import { createContext, useContext, type ReactNode } from 'react';

const ApiContext = createContext<CaseManagementApi | null>(null);

/** Supplies the platform-built API (web BFF transport or native bearer transport). */
export function ApiProvider({ api, children }: { api: CaseManagementApi; children: ReactNode }) {
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
}

export function useApi(): CaseManagementApi {
  const api = useContext(ApiContext);
  if (!api) throw new Error('useApi must be used inside <ApiProvider>');
  return api;
}
