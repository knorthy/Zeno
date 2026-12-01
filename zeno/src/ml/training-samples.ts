import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Uploads one photo and the parts the user confirmed are in it, to train the recognition model.
 * Only called after the user opts in on the Scan screen.
 */
export async function submitTrainingSample(uri: string, parts: string[]) {
  if (!API_URL) throw new Error('No server connected yet, nothing was sent.');

  // Re-encoding drops EXIF (including GPS location) and shrinks the upload.
  const ref = await ImageManipulator.manipulate(uri).resize({ width: 1024 }).renderAsync();
  const small = await ref.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });

  const form = new FormData();
  form.append('image', { uri: small.uri, name: 'sample.jpg', type: 'image/jpeg' } as unknown as Blob);
  parts.forEach((p) => form.append('parts[]', p));

  // shortcut: no auth header yet, add the Sanctum token once login exists (backend guide part 12).
  const res = await fetch(`${API_URL}/training-samples`, {
    method: 'POST',
    body: form,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status}).`);
}
