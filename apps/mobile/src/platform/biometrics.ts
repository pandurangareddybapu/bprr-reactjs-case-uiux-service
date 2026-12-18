import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Local convenience gate only: biometrics unlock the app on this device but do
 * not replace server authentication (the OIDC session is still required).
 */
export async function biometricsAvailable(): Promise<boolean> {
  return (
    (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync())
  );
}

export async function authenticateWithBiometrics(promptMessage: string): Promise<boolean> {
  if (!(await biometricsAvailable())) return true;
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    disableDeviceFallback: false,
    cancelLabel: undefined,
  });
  return result.success;
}
