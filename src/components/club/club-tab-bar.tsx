import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';

interface ClubTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigateToTab: (routeKey: string) => void;
  insets: { bottom: number };
}

const TAB_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }
> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  standby: { label: 'Pool', icon: 'time-outline', activeIcon: 'time' },
  host: { label: 'Host', icon: 'add-circle-outline', activeIcon: 'add-circle' },
  profile: { label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
};

export function ClubTabBar({ state, navigateToTab, insets }: ClubTabBarProps) {
  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const cfg = TAB_CONFIG[route.name] ?? {
          label: route.name,
          icon: 'ellipse-outline' as const,
          activeIcon: 'ellipse' as const,
        };

        const onPress = () => {
          if (!isFocused) {
            Haptics.selectionAsync().catch(() => {});
            navigateToTab(route.key);
          }
        };

        return (
          <PressableScale
            key={route.key}
            onPress={onPress}
            accessibilityLabel={cfg.label}
            style={[styles.tabBtn, isFocused && styles.tabBtnActive]}
          >
            <Ionicons
              name={isFocused ? cfg.activeIcon : cfg.icon}
              size={20}
              color={isFocused ? ClubColors.white : ClubColors.inkSubtle}
            />
            {isFocused ? <Text style={styles.tabLabel}>{cfg.label}</Text> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.white,
    borderTopWidth: 1,
    borderTopColor: ClubColors.hairline,
    paddingTop: 10,
    paddingHorizontal: 18,
  },
  tabBtn: {
    height: 42,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: ClubRadii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabBtnActive: {
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 18,
  },
  tabLabel: {
    color: ClubColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
