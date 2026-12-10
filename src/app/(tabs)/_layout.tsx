import React from 'react';
import { Tabs } from 'expo-router';

import { ClubTabBar } from '@/components/club/club-tab-bar';
import { ClubColors } from '@/constants/club-theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <ClubTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'none', // Per animate-expo: tabs are peers and never slide
        sceneStyle: { backgroundColor: ClubColors.canvas },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="standby" options={{ title: 'Pool' }} />
      <Tabs.Screen name="host" options={{ title: 'Host' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
