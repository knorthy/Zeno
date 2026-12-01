# Zeno part recognition (training)

Goal: the phone tells which known parts are in a photo, fully on-device and free to run.
Recognition has three layers; the app already has the first two.

| Layer | Needs training | Status |
| --- | --- | --- |
| Manual picker | no | in the app (`zeno/src/app/(tabs)/scan.tsx`) |
| Label reading (OCR of printed text like "ESP32", "SG90") | no | in the app (`zeno/src/ml/read-labels.ts`), needs a development build |
| Visual model (parts with no readable text: resistors, LEDs, bare modules) | **yes** | this folder |

## The important decision: classifier first, detector later

The app can only collect **photo-level labels** ("this photo contains ESP32 and DHT22"). It cannot collect bounding boxes.

- A **multi-label image classifier** trains directly on photo-level labels, so the crowd-collected photos are enough. Output is one probability per part. It answers "which parts are in this photo", which is all the suggestions feature needs.
- A **detector** (YOLO style) needs a box drawn around every part in every photo. That is slow manual work. Only add it if the classifier is not accurate enough on piles of parts, and use the classifier plus a free labelling tool to speed up the boxing.

So the first trained model is a multi-label classifier. Small pretrained backbones (MobileNetV3 or EfficientNet-Lite) fine-tune well on a few hundred photos per part and run fast on a phone.

**Licence check before choosing tools:** Ultralytics YOLO is AGPL-3.0 as far as I know, which would require open-sourcing Zeno under AGPL or buying their commercial licence. A TensorFlow/Keras or PyTorch classifier built on Apache or BSD licensed backbones avoids that. Re-check the current terms before using anything.

## Data

- `classes.txt` is the list of parts, one per line. It must match `ALL_COMPONENTS` in `zeno/src/data/posts.tsx` and the backend `ComponentSeeder`. Change all three together. Do not rename or reorder lines after training starts, the model output follows this order.
- Target: about 150 photos per part to start, 300+ later. Include photos with several parts together, different backgrounds, lighting and angles, and parts both alone and in piles.
- Sources, in order of cost:
  1. Your own photos (30 minutes with your parts gets you started).
  2. User contributions from the app (opt-in). Backend guide part 14 stores them. `php artisan samples:export` writes a dataset in the layout below.
  3. Public datasets, only after checking their licence allows use in a published app.
- Review contributed photos before training. Users can tick wrong parts, and photos may show faces or other private things. Delete those.

Dataset layout produced by the export:

```
dataset/
  images/<id>.jpg
  labels.csv        id,parts        (parts separated by |)
```

## Steps (once there are about 100 photos per part)

1. Split 80/10/10 into train, validation and test. Keep all photos from one contributor in the same split.
2. Fine-tune a pretrained backbone with a sigmoid multi-label head and binary cross-entropy. Free Colab GPU is enough.
3. Evaluate on the test split: per-part precision and recall, not just overall accuracy. Decide a probability threshold per part. Parts that stay below roughly 80% recall should be left to OCR and the manual picker.
4. Export to TFLite (float16 or int8 quantised), target under 10 MB.
5. Put the model in `zeno/assets/models/` and add the class order file next to it.

Training scripts are not written yet. They depend on the licence decision above and on having a first batch of photos, so write them then.

## App integration (when a model exists)

Plan, not built yet:
1. `npx expo install react-native-fast-tflite react-native-nitro-modules` and add its config plugin. The version that works with Expo SDK 58 has not been verified, so test it in a development build first.
2. Resize the photo to the model input size with `expo-image-manipulator`, decode it to pixels with a small JPEG decoder, and run the model.
3. Add the model's parts to the result of `readPartLabels` in `scan.tsx`, using the per-part thresholds from step 3.

## Privacy rules for collected photos

- Opt-in per photo, off by default, with the exact contents stated (done in the Scan screen).
- The app re-encodes and resizes before sending, which removes EXIF location data.
- Keep the collected photos private (never serve them publicly) and keep the backup encrypted if it leaves your machine.
- Add a way for a user to delete their contributions before launch (backend guide part 14).
