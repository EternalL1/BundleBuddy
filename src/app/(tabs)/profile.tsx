import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user,
    role,
    setRole,
    regionVerified,
    triggerT72Grace,
    triggerT24FlashClaim,
    resetDemo,
  } = useBuddyBundle();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 14, 24) }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Centered Club Avatar + Trust Streak */}
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.initials}</Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <View style={styles.streakBadge}>
          <Ionicons name="star" size={13} color={ClubColors.ink} />
          <Text style={styles.streakText}>{user.streakLabel}</Text>
        </View>
      </View>

      {/* Personal Info Card */}
      <View style={styles.card}>
        <Text style={styles.cardHeading}>Personal info</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>E-mail</Text>
          <Text style={styles.rowValue}>{user.email}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>GCash / Mobile</Text>
          <Text style={styles.rowValue}>{user.phone}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Region lock</Text>
          <Text style={styles.rowValue}>
            {regionVerified ? 'Philippines (Locked 60d)' : 'Philippines (IP Browse)'}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Platform custody</Text>
          <Text style={[styles.rowValue, { color: ClubColors.olive }]}>₱0.00 (Direct P2P)</Text>
        </View>
      </View>

      {/* Interactive Safety Net Simulator (for testing both sides on device) */}
      <View style={styles.simCard}>
        <View style={styles.simHeader}>
          <Text style={styles.cardHeading}>Safety Net Simulator</Text>
          <Text style={styles.simTag}>Local Mock State</Text>
        </View>
        <Text style={styles.simSub}>
          Test the full renewal failure &amp; Host Swap Checklist flow right on your device.
        </Text>

        {/* Perspective Switcher */}
        <View style={styles.roleRow}>
          <PressableScale
            onPress={() => setRole('member')}
            style={[styles.roleBtn, role === 'member' && styles.roleBtnActive]}
          >
            <Text style={[styles.roleBtnText, role === 'member' && styles.roleBtnTextActive]}>
              Member / Standby
            </Text>
          </PressableScale>
          <PressableScale
            onPress={() => {
              setRole('host');
              router.push('/lobby/lob-spotify-1');
            }}
            style={[styles.roleBtn, role === 'host' && styles.roleBtnActive]}
          >
            <Text style={[styles.roleBtnText, role === 'host' && styles.roleBtnTextActive]}>
              Host (Bea S.)
            </Text>
          </PressableScale>
        </View>

        <View style={styles.simButtons}>
          <PressableScale
            onPress={() => {
              triggerT72Grace();
              router.push('/(tabs)');
            }}
            style={styles.simActionBtn}
          >
            <Text style={styles.simActionTitle}>1. Fire T-72h Grace Window</Text>
            <Ionicons name="chevron-forward" size={16} color={ClubColors.ink} />
          </PressableScale>

          <PressableScale
            onPress={() => {
              triggerT24FlashClaim();
              router.push('/(tabs)');
            }}
            style={[styles.simActionBtn, { backgroundColor: ClubColors.amber }]}
          >
            <Text style={styles.simActionTitle}>2. Fire T-24h 15-Min Flash-Claim</Text>
            <Ionicons name="flash" size={16} color={ClubColors.ink} />
          </PressableScale>

          <PressableScale onPress={resetDemo} style={styles.resetBtn}>
            <Text style={styles.resetBtnText}>Reset All Demo State</Text>
          </PressableScale>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: ClubColors.canvas,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 36,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: ClubColors.cream,
    borderWidth: 3,
    borderColor: ClubColors.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: ClubColors.ink,
    marginTop: 10,
    letterSpacing: -0.3,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: ClubColors.amber,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: ClubRadii.pill,
    marginTop: 8,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  card: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.xl,
    padding: 18,
    gap: 12,
    marginBottom: 16,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  rowLabel: {
    fontSize: 13,
    color: ClubColors.inkMuted,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
    flexShrink: 1,
    textAlign: 'right',
  },
  simCard: {
    backgroundColor: ClubColors.white,
    borderRadius: ClubRadii.xl,
    borderWidth: 1.5,
    borderColor: ClubColors.creamBorder,
    padding: 18,
    gap: 10,
  },
  simHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  simTag: {
    fontSize: 11,
    fontWeight: '700',
    color: ClubColors.olive,
    backgroundColor: ClubColors.oliveSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: ClubRadii.pill,
  },
  simSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    lineHeight: 17,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  roleBtn: {
    flex: 1,
    height: 40,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBtnActive: {
    backgroundColor: ClubColors.ink,
  },
  roleBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  roleBtnTextActive: {
    color: ClubColors.white,
  },
  simButtons: {
    gap: 8,
    marginTop: 4,
  },
  simActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.cream,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: ClubRadii.md,
  },
  simActionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  resetBtn: {
    height: 42,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.urgentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.urgent,
  },
});
