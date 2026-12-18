import type { LiveUpdates } from '@cm/api-client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { createLiveUpdates, createWebApi } from './app/bootstrap/api';
import { AppProviders } from './app/providers/AppProviders';
import { createAppRouter } from './app/router/router';
import { createWebStore } from './app/store/store';
import './styles/global.css';

async function bootstrap() {
  let mockLive: LiveUpdates | undefined;
  // Compared against the raw env var so Vite can statically drop the mock chunk in http builds.
  if (import.meta.env.VITE_API_MODE !== 'http') {
    const { startMockApi } = await import('./app/bootstrap/mocks');
    mockLive = (await startMockApi()).live;
  }
  const store = createWebStore();
  const api = createWebApi();
  const router = createAppRouter();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppProviders store={store} api={api} live={createLiveUpdates(mockLive)}>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();
