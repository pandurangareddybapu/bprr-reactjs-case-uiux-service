/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_MODE?: 'mock' | 'http';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_LIVE_EVENTS_URL?: string;
  readonly VITE_BFF_LOGIN_URL?: string;
  readonly VITE_BFF_LOGOUT_URL?: string;
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
