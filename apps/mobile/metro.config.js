// Expo's default Metro config detects pnpm/monorepo workspaces automatically
// (watchFolders + nodeModulesPaths), so shared packages are consumed as source.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Resolve `exports` maps (e.g. @cm/localization/react).
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
