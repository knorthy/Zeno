import { ALL_COMPONENTS } from '@/data/posts';

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Boards print "SG90" or "SSD1306", not the full "SG90 Servo", so also match any model-number word.
const needles = (name: string) => [
  squash(name),
  ...name.split(/\s+/).filter((w) => /\d/.test(w) && w.length >= 4).map(squash),
];

/**
 * Reads printed text off a photo on the phone and returns the known parts it names.
 * Returns null when text recognition is unavailable (Expo Go, or the native module failed to load),
 * so callers can fall back to the manual picker.
 */
export async function readPartLabels(uri: string): Promise<string[] | null> {
  try {
    // Loaded lazily so a missing native module cannot crash the screen at import time.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TextRecognition = require('@react-native-ml-kit/text-recognition').default;
    const { text } = await TextRecognition.recognize(uri);
    const found = squash(text);
    return ALL_COMPONENTS.filter((c) => needles(c).some((n) => found.includes(n)));
  } catch {
    return null;
  }
}
