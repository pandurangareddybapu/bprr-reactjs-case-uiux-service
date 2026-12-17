import { I18nProvider } from '@cm/localization/react';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { CmThemeProvider, ToastProvider } from '../src';

function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider locale="en" timeZone="UTC">
      <CmThemeProvider mode="light">
        <ToastProvider>{children}</ToastProvider>
      </CmThemeProvider>
    </I18nProvider>
  );
}

export function renderUi(ui: ReactElement, options?: RenderOptions) {
  return render(ui, { wrapper: Providers, ...options });
}
