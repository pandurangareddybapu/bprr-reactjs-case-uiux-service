import type { SecureStorage } from '@cm/auth-core';
import * as SecureStore from 'expo-secure-store';

/**
 * OS-backed secure storage (iOS Keychain / Android Keystore). Tokens and drafts
 * go here — never AsyncStorage or plain files. Items are device-only and are not
 * restored from backups.
 */
const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export const secureStorage: SecureStorage = {
  getItem: (key) => SecureStore.getItemAsync(key, options),
  setItem: (key, value) => SecureStore.setItemAsync(key, value, options),
  deleteItem: (key) => SecureStore.deleteItemAsync(key, options),
};
