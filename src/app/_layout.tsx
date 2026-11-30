import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { I18nProvider } from '../i18n';
import { colors } from '../theme';

declare module 'expo-router' {}

export default function RootLayout() {
  return (
    <I18nProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="scan" />
        <Stack.Screen name="photos-to-pdf" />
        <Stack.Screen name="create" />
        <Stack.Screen name="sign" />
        <Stack.Screen name="documents" />
        <Stack.Screen name="ask-ai" />
        <Stack.Screen name="settings" />
      </Stack>
    </I18nProvider>
  );
}
