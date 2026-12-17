export * from './hooks';
export * from './selectors';
export * from './store';
export * from './slices/preferences';
export * from './slices/session';
export * from './slices/workspace';
export { Provider as StoreProvider } from 'react-redux';

import { preferencesSlice } from './slices/preferences';
import { sessionSlice } from './slices/session';
import { workspaceSlice } from './slices/workspace';

export const preferencesActions = preferencesSlice.actions;
export const workspaceActions = workspaceSlice.actions;
export const sessionActions = sessionSlice.actions;
