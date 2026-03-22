import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppProvider, useApp } from '@/store/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = { anchor: '(tabs)' };

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { state }   = useApp();

  useEffect(() => {
    if (state.isLoading) return;
    if (!state.onboardingComplete) router.replace('/onboarding');
  }, [state.isLoading, state.onboardingComplete]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)"          options={{ headerShown: false }} />
        <Stack.Screen name="onboarding"      options={{ headerShown: false }} />
        <Stack.Screen name="exercise-feed"    options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="exercise-detail" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="exercise-timer"  options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="session-runner"  options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="store"           options={{ animation: 'slide_from_bottom' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <RootLayoutNav />
      </AppProvider>
    </GestureHandlerRootView>
  );
}
