import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { GlobalClubSheets } from '@/components/club/global-sheets';
import { ClubColors } from '@/constants/club-theme';
import { BuddyBundleProvider } from '@/context/buddy-bundle-store';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <BuddyBundleProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: ClubColors.canvas },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
            <Stack.Screen
              name="lobby/[id]"
              options={{
                headerShown: false,
                animation: 'default',
              }}
            />
          </Stack>
          <GlobalClubSheets />
        </BuddyBundleProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ClubColors.canvas,
  },
});
