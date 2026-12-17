import { createApi, createLiveEmitter, createWebTransport } from '@cm/api-client';
import { createHandlers, createMockBackend } from '@cm/testing';
import { createAppStore } from '@cm/state';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { setupServer } from 'msw/node';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppProviders } from '../src/app/providers/AppProviders';
import { routes } from '../src/app/router/router';

const backend = createMockBackend();
const server = setupServer(...createHandlers(backend));
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const api = createApi(
    createWebTransport({ baseUrl: 'http://localhost/api/v1', getCsrfToken: () => 'test' }),
  );
  render(
    <AppProviders store={createAppStore()} api={api} live={createLiveEmitter()}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return router;
}

describe('web app integration (MSW at the HTTP boundary)', () => {
  it('redirects anonymous users to sign-in and returns them to the requested page', async () => {
    const router = renderApp('/customers');
    await userEvent.type(await screen.findByRole('textbox', { name: /Username/ }), 'agent');
    await userEvent.type(screen.getByLabelText(/Password/), 'secret');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Customers' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/customers');
    // Agents see masked PII (backend-enforced, surfaced by the UI).
    const table = await screen.findByRole('table', { name: 'Customers' });
    expect(within(table).getAllByText(/•/).length).toBeGreaterThan(0);
  });

  it('shows a forbidden page for routes the user lacks permission for', async () => {
    renderApp('/administration');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Access denied' }),
    ).toBeInTheDocument();
  });

  it('rejects open redirects after sign-in', async () => {
    await createApi(createWebTransport({ baseUrl: 'http://localhost/api/v1' })).session.destroy();
    const router = renderApp('/login?returnTo=//evil.example.com');
    await userEvent.type(await screen.findByRole('textbox', { name: /Username/ }), 'agent');
    await userEvent.type(screen.getByLabelText(/Password/), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByRole('heading', { level: 1, name: 'Dashboard' });
    expect(router.state.location.pathname).toBe('/dashboard');
  });
});
