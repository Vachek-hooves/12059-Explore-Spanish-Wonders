import RNFS from 'react-native-fs';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';
import { Alert } from 'react-native';
const directory = RNFS.DocumentDirectoryPath + '/challenge-photos';
export const photoUri = (name: string) => 'file://' + directory + '/' + name;
export async function pickPhotos(
  camera: boolean,
  limit: number,
): Promise<string[]> {
  const result: ImagePickerResponse = await (camera
    ? launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 2048,
        maxHeight: 2048,
        saveToPhotos: false,
      })
    : launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: limit,
        maxWidth: 2048,
        maxHeight: 2048,
        quality: 0.8,
      }));
  if (result.didCancel) {
    return [];
  }
  if (result.errorCode) {
    throw new Error(
      result.errorMessage ||
        'Photo access is unavailable. Check camera and photo permissions in Settings.',
    );
  }
  await RNFS.mkdir(directory);
  const names: string[] = [];
  try {
    for (const asset of (result.assets || []).slice(0, limit)) {
      if (asset.uri) {
        const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${
          asset.type === 'image/png' ? 'png' : 'jpg'
        }`;
        await RNFS.copyFile(asset.uri, directory + '/' + name);
        names.push(name);
      }
    }
  } catch (error) {
    await removePhotos(names);
    throw error;
  }
  return names;
}
export async function removePhotos(names: string[]) {
  await Promise.all(
    names.map(async name => {
      try {
        const path = directory + '/' + name;
        if (await RNFS.exists(path)) {
          await RNFS.unlink(path);
        }
      } catch {
        Alert.alert(
          'Photo cleanup failed',
          'A local photo could not be removed from storage.',
        );
      }
    }),
  );
}
