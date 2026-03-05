import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  const loadSubscriptions = useSubscriptionStore((s) => s.loadSubscriptions);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const initializeAuth = useAuthStore((s) => s.initialize);
  const theme = useSettingsStore((s) => s.settings.theme);
  const systemScheme = useColorScheme();
  const isDark =
    theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;

  useEffect(() => {
    loadSettings().then(() => loadSubscriptions());
    initializeAuth();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.background },
          headerTintColor: palette.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: palette.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add"
          options={{
            title: 'Add Subscription',
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerStyle: { backgroundColor: palette.surface },
            headerTintColor: palette.text,
          }}
        />
        <Stack.Screen
          name="subscription/[id]"
          options={{
            title: 'Subscription Detail',
            headerStyle: { backgroundColor: palette.background },
            headerTintColor: palette.text,
          }}
        />
        <Stack.Screen
          name="subscription/edit/[id]"
          options={{
            title: 'Edit Subscription',
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerStyle: { backgroundColor: palette.surface },
            headerTintColor: palette.text,
          }}
        />
        <Stack.Screen
          name="auth"
          options={{
            title: 'Sign In',
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerStyle: { backgroundColor: palette.surface },
            headerTintColor: palette.text,
          }}
        />
        <Stack.Screen
          name="profile"
          options={{
            title: 'Profile',
            headerStyle: { backgroundColor: palette.background },
            headerTintColor: palette.text,
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
