import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthSessionProvider } from '@/hooks/useAuthSession';
import { configureNotificationHandler } from '@/services/notificationService';

configureNotificationHandler();

export default function RootLayout() {
  return (
    <AuthSessionProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#f7fbf8' },
          animation: 'slide_from_right',
        }}
      />
    </AuthSessionProvider>
  );
}
