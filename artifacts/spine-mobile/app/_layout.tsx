import React, { useEffect, useRef } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useFonts } from 'expo-font';
import {
  AtkinsonHyperlegible_400Regular,
  AtkinsonHyperlegible_700Bold,
} from '@expo-google-fonts/atkinson-hyperlegible';
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
} from '@expo-google-fonts/ibm-plex-mono';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { setAuthTokenGetter, setBaseUrl } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider, getApiBaseUrl, getStoredAuthToken } from '@/lib/auth';
import {
  configureForegroundNotifications,
  extractApprovalPlanId,
} from '@/lib/notifications';
import colors from '@/constants/colors';

// Configure shared API client at module level before any component renders
const apiBase = getApiBaseUrl();
if (apiBase) {
  setBaseUrl(apiBase);
}
setAuthTokenGetter(getStoredAuthToken);
configureForegroundNotifications();

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: false,
    },
  },
});

function RootLayoutNav() {
  const scheme = useColorScheme();
  const router = useRouter();
  const lastHandledNotificationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      const bg =
        scheme === 'dark' ? colors.dark.background : colors.light.background;
      SystemUI.setBackgroundColorAsync(bg).catch(() => {});
    }
  }, [scheme]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null,
    ) => {
      if (!response) return;
      const requestId = response.notification.request.identifier;
      if (requestId && lastHandledNotificationIdRef.current === requestId) {
        return;
      }

      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;
      const planId = extractApprovalPlanId(data);
      if (!planId) return;

      lastHandledNotificationIdRef.current = requestId;
      router.push({
        pathname: '/approval/[planId]',
        params: { planId },
      });
    };

    Notifications.getLastNotificationResponseAsync()
      .then((response) => handleNotificationResponse(response))
      .catch(() => {});

    const subscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        handleNotificationResponse(response);
      });

    return () => {
      subscription.remove();
    };
  }, [router]);

  return (
    <Stack screenOptions={{ headerBackTitle: 'Back' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="connection/[id]"
        options={{ headerShown: true, title: 'Connection' }}
      />
      <Stack.Screen
        name="approval/[planId]"
        options={{ headerShown: true, title: 'Approval Review' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    AtkinsonHyperlegible_400Regular,
    AtkinsonHyperlegible_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <KeyboardProvider>
                <RootLayoutNav />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
