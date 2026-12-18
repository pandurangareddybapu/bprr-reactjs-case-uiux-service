import type { UploadPart } from '@cm/api-client';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';

export interface PickedFile {
  part: UploadPart;
  name: string;
  size: number;
  type: string;
}

/** Native document selection (Files app / Storage Access Framework). */
export async function pickDocument(): Promise<PickedFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets[0]) return null;
  const a = result.assets[0];
  const type = a.mimeType ?? 'application/octet-stream';
  return { part: { uri: a.uri, name: a.name, type }, name: a.name, size: a.size ?? 0, type };
}

/** Camera capture for document photos. */
export async function takePhoto(): Promise<PickedFile | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return null;
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    exif: false,
  });
  if (result.canceled || !result.assets[0]) return null;
  const a = result.assets[0];
  const name = a.fileName ?? `photo-${Date.now()}.jpg`;
  const type = a.mimeType ?? 'image/jpeg';
  return { part: { uri: a.uri, name, type }, name, size: a.fileSize ?? 0, type };
}

/**
 * Authorised download to the app cache (bearer header added here, never a
 * pre-signed storage URL), then hand-off to the OS share sheet. The cached file
 * is deleted once sharing completes to limit data left on the device.
 */
export async function downloadAndShare(
  url: string,
  fileName: string,
  accessToken: string | null,
): Promise<void> {
  const target = new File(Paths.cache, `${Date.now()}-${fileName.replace(/[^\w.-]/g, '_')}`);
  const file = await File.downloadFileAsync(url, target, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    idempotent: true,
  });
  try {
    if (await Sharing.isAvailableAsync())
      await Sharing.shareAsync(file.uri, { dialogTitle: fileName });
  } finally {
    if (file.exists) file.delete();
  }
}
