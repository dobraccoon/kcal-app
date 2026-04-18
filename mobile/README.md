# KCal Mobile

Cross-platform iOS and Android app for the KCal nutrition tracking service, built with Expo.

## Tech Stack

- **Expo SDK 51** — managed workflow
- **React Native** — cross-platform UI
- **Expo Router** — file-based navigation
- **TanStack Query v5** — server state
- **Expo SecureStore** — secure JWT storage
- **Axios** — HTTP client
- **EAS Build** — cloud builds for iOS/Android

## Prerequisites

- Node.js 20+
- npm or yarn
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- KCal server running (see `../server/README.md`)
- For iOS: macOS + Xcode
- For Android: Android Studio + emulator

## Running Locally

### 1. Install dependencies

```bash
cd mobile
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env:
# EXPO_PUBLIC_API_URL=http://your-local-ip:8080/api
```

> **Note:** When using a physical device, use your machine's local IP address (e.g., `http://192.168.1.100:8080/api`) instead of `localhost`.

### 3. Start Expo

```bash
npm start
# or
npx expo start
```

### 4. Run on device/simulator

```bash
# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Or scan the QR code with Expo Go app on your physical device
```

## Building for Distribution

### Using EAS Build (recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project (first time)
eas build:configure

# Build for Android (APK)
eas build --platform android --profile preview

# Build for iOS (IPA)
eas build --platform ios --profile preview

# Production builds
eas build --platform all
```

### Local builds

```bash
# Android APK (requires Android SDK)
npx expo run:android

# iOS (requires macOS + Xcode)
npx expo run:ios
```

## Project Structure

```
mobile/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout + auth gate
│   ├── auth.tsx            # Login/Register screen
│   └── (tabs)/             # Tab navigator
│       ├── _layout.tsx     # Tab bar configuration
│       ├── index.tsx       # Home / Dashboard
│       ├── stats.tsx       # Statistics
│       ├── dishes.tsx      # Dishes management
│       └── profile.tsx     # Profile & settings
├── src/
│   ├── api/                # API client + endpoints
│   ├── components/         # Shared components
│   ├── store/              # Auth state (SecureStore)
│   ├── types/              # TypeScript types
│   └── utils/              # Helpers, colors, formatting
├── assets/                 # Icons, splash screen
├── app.json                # Expo config
└── eas.json                # EAS Build config
```

## Screens

| Screen | Description |
|--------|-------------|
| Auth | Email/password login and registration |
| Home | Today's calorie summary, meal list, quick add |
| Stats | Browse any past date, edit/delete meals |
| Dishes | Create and manage personal recipes |
| Profile | Set calorie limit, macro goals, sign out |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_API_URL` | Backend API URL (e.g., `http://192.168.1.100:8080/api`) |

## Deployment

### App Store (iOS)

```bash
eas build --platform ios --profile production
eas submit --platform ios
```

### Google Play (Android)

```bash
eas build --platform android --profile production
eas submit --platform android
```

### Over-the-Air Updates

```bash
eas update --branch production --message "Bug fixes"
```

## Notes

- Uses `expo-secure-store` for secure JWT token storage on device
- All API calls are made through Axios with automatic token injection
- The app requires the KCal server to be running and accessible
- For production, set `EXPO_PUBLIC_API_URL` to your deployed server URL
