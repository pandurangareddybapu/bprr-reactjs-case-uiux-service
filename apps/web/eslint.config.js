import { createConfig } from '@cm/eslint-config';

export default createConfig({
  platform: 'web',
  react: true,
  ignores: ['public/mockServiceWorker.js', 'playwright-report/**', 'test-results/**'],
});
