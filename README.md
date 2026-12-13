# Zeno

"Stack Overflow for embedded systems": a mobile community platform where makers and hobbyists share embedded-systems projects, and the app helps them work out what to build from the parts they already own.

> Status: early stage. The app is still the Expo starter template. Everything under **Features** and **Planned tech stack** is the plan, not what is built yet.

## Features

1. **Project Q&A and community feed.** Users post projects (write-ups, questions, discussions). Others comment and answer. Structure is similar to Stack Overflow: posts, tags, votes and comments.
2. **Component extraction from posts.** When a project is posted, the system identifies the components used (e.g. ESP32, DHT22 sensor, Arduino Uno) and tags the post with them. Projects become searchable and filterable by component, not just by title or keyword.
3. **Photo-based component recognition and project suggestions.** The user photographs the parts they have (resistors, microcontrollers, sensor modules, etc.). The app identifies what is in the photo, then suggests existing projects or ideas that use that set of components.

## Target platform

Mobile, publishing to Google Play first. Apple App Store possibly later, from the same codebase.

## Planned tech stack

| Area | Plan |
| --- | --- |
| Mobile client | React Native with TypeScript, using Expo and Expo Router. Cross-platform so iOS can follow later. |
| Backend | Likely Laravel + SQL. May change depending on how the recognition pipeline is built. |
| Component recognition (photos) | Cloud inference for the MVP: the app sends the photo to the backend, which runs a vision model or calls an LLM/vision API and returns the identified components. On-device inference (e.g. TensorFlow Lite) is a possible later optimization. |
| Component extraction (text) | LLM-based extraction from free-text project descriptions, so users don't have to fill in rigid structured fields. |

## Getting started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

   The output lists ways to open the app: a [development build](https://docs.expo.dev/develop/development-builds/introduction/), the [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/), the [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/), or [Expo Go](https://expo.dev/go).

Routes live in `src/app/` (file-based routing with [Expo Router](https://docs.expo.dev/router/introduction)). Keep components, hooks and utilities outside that folder.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the dev server |
| `npm run android` / `npm run ios` / `npm run web` | Start the dev server and open on that platform |
| `npm run lint` | Lint (`expo lint`) |
| `npx tsc --noEmit` | Typecheck |

## Learn more

- [Expo documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction)
  

