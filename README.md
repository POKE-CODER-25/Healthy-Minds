# Healthy Minds

Healthy Minds is a mobile-first Expo app for discipline-focused fitness transformation. Users create an account, choose a long-term body path, submit a body report, and enter a dashboard shaped around their goal.

## Tech Stack

- Expo SDK 56
- React Native 0.85
- React 19
- Expo Router, built on React Navigation
- Firebase Authentication
- Firebase Firestore
- TypeScript

## Run Locally

```bash
npm install
npx expo start
```

## Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com.
2. Enable Authentication with the Email/Password provider.
3. Create a Firestore database.
4. Copy your web app config into `src/config/firebase.ts`.

```ts
const firebaseConfig = {
  apiKey: '...',
  authDomain: '...',
  projectId: '...',
  storageBucket: '...',
  messagingSenderId: '...',
  appId: '...',
};
```

Suggested Firestore profile shape:

```ts
users/{uid} = {
  uid,
  email,
  displayName,
  selectedPath: 'cutting' | 'bulking' | 'bodybuilding' | 'health',
  pathLocked: boolean,
  bodyReport: {
    height,
    weight,
    age,
    gender,
    foodType,
    budget,
    gymAccess,
    activityLevel,
    timeAvailablePerDay
  },
  streak,
  disciplineScore,
  createdAt,
  updatedAt
}
```

## App Flow

1. Splash screen resolves the Firebase auth session.
2. New users go to welcome, signup, or login.
3. After login, Firestore is checked for `users/{uid}`.
4. Users without `selectedPath` choose Cutting, Bulking, Bodybuilding, or Health.
5. Cutting, Bulking, and Bodybuilding are locked once saved.
6. Health users can choose a transformation path later.
7. Users complete the body report form.
8. The dashboard is selected from the saved `selectedPath`.

## Bodybuilding Unlock

`src/utils/bodybuildingUnlock.ts` contains placeholder logic for unlocking a later switch into Bodybuilding after 183 usage days and a 180-day streak. New users can choose Bodybuilding during onboarding. Cutting and Bulking users cannot freely switch into Bodybuilding later until the unlock rule passes.

## Project Structure

```text
src/app                 Expo Router screens
src/components          Reusable shell, cards, forms, buttons
src/config              Firebase config placeholder
src/constants           Theme and fitness path constants
src/hooks               Auth session provider
src/screens/dashboards  Path-specific dashboards
src/services            Firestore profile service
src/types               Shared app types
src/utils               Unlock and progression helpers
```

## Future Tracking Integrations

Tracking cards include code comments and helper text for future integration with Google Fit, Apple Health, device sensors, and real movement tracking.
