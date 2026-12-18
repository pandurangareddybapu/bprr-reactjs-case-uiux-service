import { createConfig } from '@cm/eslint-config';

export default createConfig({
  platform: 'native',
  react: true,
  ignores: ['.expo/**', 'android/**', 'ios/**', 'metro.config.js', 'babel.config.js'],
});
