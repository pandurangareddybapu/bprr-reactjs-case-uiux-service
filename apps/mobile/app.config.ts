import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Expo app configuration. Builds run locally (`expo prebuild` + Gradle/Xcode)
 * or in self-hosted CI; Expo's hosted EAS services are optional, never required.
 * Only EXPO_PUBLIC_* variables reach the bundle — never put secrets in them.
 */
const universalLinkDomain = process.env.UNIVERSAL_LINK_DOMAIN; // e.g. cases.example.com

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Case Management',
  slug: 'case-management',
  scheme: 'casemanagement',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: process.env.IOS_BUNDLE_ID ?? 'com.example.casemanagement',
    supportsTablet: true,
    associatedDomains: universalLinkDomain ? [`applinks:${universalLinkDomain}`] : undefined,
    infoPlist: {
      NSFaceIDUsageDescription: 'Unlock Case Management with Face ID.',
      NSCameraUsageDescription: 'Take photos of documents to attach to a case.',
      NSPhotoLibraryUsageDescription: 'Attach images to a case.',
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: process.env.ANDROID_PACKAGE ?? 'com.example.casemanagement',
    adaptiveIcon: { backgroundColor: '#1F4FB0' },
    // Never allow the OS to back up app data (tokens/drafts live in the Keystore/app sandbox).
    allowBackup: false,
    permissions: ['CAMERA', 'USE_BIOMETRIC', 'POST_NOTIFICATIONS'],
    intentFilters: universalLinkDomain
      ? [
          {
            action: 'VIEW',
            autoVerify: true,
            data: [{ scheme: 'https', host: universalLinkDomain, pathPrefix: '/cases' }],
            category: ['BROWSABLE', 'DEFAULT'],
          },
        ]
      : undefined,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    ['expo-local-authentication', { faceIDPermission: 'Unlock Case Management with Face ID.' }],
    ['expo-image-picker', { cameraPermission: 'Take photos of documents to attach to a case.' }],
    ['expo-notifications', { color: '#1F4FB0' }],
  ],
  experiments: { typedRoutes: true },
  extra: {
    apiMode: process.env.EXPO_PUBLIC_API_MODE ?? 'mock',
  },
});
