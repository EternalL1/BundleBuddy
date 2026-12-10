import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';
import { PH_SERVICES } from '@/data/mock-data';

function formatCountdown(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user,
    role,
    setRole,
    regionVerified,
    lobbies,
    standbyEntry,
    flashClaim,
    openP2PSheet,
    skipFlashClaim,
  } = useBuddyBundle();

  const openLobbies = lobbies.filter((l) => l.status !== 'full' || l.swapState !== 'healthy');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 12, 20) }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Host Perspective Banner (if toggled in Profile) */}
      {role === 'host' ? (
        <View style={styles.hostStrip}>
          <View style={styles.hostStripLeft}>
            <View style={styles.hostDot} />
            <Text style={styles.hostStripText}>Host View (Bea Santos)</Text>
          </View>
          <PressableScale onPress={() => setRole('member')}>
            <Text style={styles.hostStripSwitch}>Switch to Member</Text>
          </PressableScale>
        </View>
      ) : null}

      {/* Club Profile Header + 9 ★ Trust Streak Pill */}
      <View style={styles.headerRow}>
        <PressableScale onPress={() => router.push('/(tabs)/profile')} style={styles.profileCluster}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.initials}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user.name}</Text>
            <View style={styles.regionRow}>
              <Ionicons name="location-outline" size={12} color={ClubColors.inkMuted} />
              <Text style={styles.regionText}>
                {regionVerified ? 'Philippines · Locked' : 'Philippines · Zero custody'}
              </Text>
            </View>
          </View>
        </PressableScale>

        <PressableScale onPress={() => router.push('/(tabs)/profile')} style={styles.streakPill}>
          <Text style={styles.streakCount}>{user.streakCount}</Text>
          <Ionicons name="star" size={14} color={ClubColors.star} />
        </PressableScale>
      </View>

      {/* Live 15-Minute Flash-Claim Safety Net Card (Sunny Amber #F6BC57 + Crisp #131212 Stroke) */}
      {role === 'member' && flashClaim && (flashClaim.status === 'active' || flashClaim.status === 'heads_up') ? (
        <View style={styles.flashCard}>
          <View style={styles.flashTopRow}>
            <View style={styles.flashTimerBadge}>
              <Ionicons name="flash" size={13} color={ClubColors.white} />
              <Text style={styles.flashTimerText}>
                {flashClaim.status === 'active' ? formatCountdown(flashClaim.secondsLeft) : 'T-72h'}
              </Text>
            </View>
            <Text style={styles.flashLabel}>
              {flashClaim.status === 'active' ? 'Flash-Claim open' : 'Heads-up · Slot opening'}
            </Text>
          </View>

          <Text style={styles.flashTitle}>
            {PH_SERVICES[flashClaim.serviceId].name} · ₱{flashClaim.amount}/mo
          </Text>
          <Text style={styles.flashSub}>
            Host {flashClaim.hostName} ({flashClaim.hostRating}★) · Pay directly via GCash QR
          </Text>

          <View style={styles.flashActions}>
            <PressableScale
              onPress={() => openP2PSheet(flashClaim.lobbyId, 'flash_claim')}
              style={styles.flashPrimaryBtn}
            >
              <Text style={styles.flashPrimaryBtnText}>
                {flashClaim.status === 'active' ? 'Claim seat' : 'Stay ready'}
              </Text>
            </PressableScale>
            <PressableScale onPress={skipFlashClaim} style={styles.flashSecondaryBtn}>
              <Text style={styles.flashSecondaryBtnText}>Skip</Text>
            </PressableScale>
          </View>
        </View>
      ) : null}

      {/* Olive Hero Card (#5A6A42) — Savings & PH Standby Pool */}
      <View style={styles.oliveHero}>
        <View style={styles.oliveLeft}>
          <Text style={styles.oliveOverline}>You're saving ₱{user.monthlySavings}/mo</Text>
          <Text style={styles.oliveTitle}>PH Standby Pool</Text>
          <Text style={styles.oliveSub}>
            {standbyEntry
              ? `#${standbyEntry.position} in ${PH_SERVICES[standbyEntry.serviceId].shortName} PH · ₱0 upfront`
              : 'First dibs when a seat opens · ₱0 upfront'}
          </Text>
          <PressableScale onPress={() => router.push('/(tabs)/standby')} style={styles.oliveCta}>
            <Text style={styles.oliveCtaText}>
              {standbyEntry ? 'Manage pool' : 'Pick services'}
            </Text>
          </PressableScale>
        </View>
        <View style={styles.oliveBadgeBox}>
          <Ionicons name="time-outline" size={24} color={ClubColors.white} />
          <Text style={styles.oliveBadgeText}>
            {standbyEntry ? `#${standbyEntry.position} PH` : '34 live'}
          </Text>
        </View>
      </View>

      {/* Warm Cream (#F9F1E1) Stacked Lobby Cards */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Lobbies in Philippines</Text>
        <Text style={styles.sectionMeta}>Direct GCash / Maya</Text>
      </View>

      <View style={styles.lobbyList}>
        {openLobbies.map((lobby) => {
          const svc = PH_SERVICES[lobby.serviceId];
          const progressPct = Math.min(100, Math.round((lobby.members.length / lobby.slotsTotal) * 100));
          const needsAttention = lobby.swapState !== 'healthy' || lobby.status === 'launch_lock';

          return (
            <PressableScale
              key={lobby.id}
              onPress={() => router.push(`/lobby/${lobby.id}`)}
              style={styles.creamCard}
            >
              <View style={styles.creamCardLeft}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {svc.name}
                  </Text>
                  {needsAttention ? (
                    <View style={styles.alertTag}>
                      <Text style={styles.alertTagText}>
                        {lobby.status === 'launch_lock'
                          ? 'Launch 6/6'
                          : lobby.swapState === 'awaiting_host_confirm' || lobby.swapState === 'awaiting_invite'
                            ? 'Host step'
                            : lobby.swapState === 'awaiting_member_confirm'
                              ? 'Confirm'
                              : lobby.swapState === 'swapped'
                                ? 'Swapped'
                                : 'Safety net'}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.cardSub} numberOfLines={1}>
                  {lobby.hostName} ({lobby.hostRating}★) ·{' '}
                  {lobby.launchMode === 'scratch' ? 'Form from scratch' : `Renews ${lobby.renewalDay}`}
                </Text>

                <View style={styles.progressRow}>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${progressPct}%`,
                          backgroundColor: lobby.status === 'launch_lock' ? ClubColors.urgent : ClubColors.olive,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressCount}>
                    {lobby.members.length}/{lobby.slotsTotal}
                  </Text>
                </View>
              </View>

              <View style={styles.creamCardRight}>
                <View style={[styles.serviceIconBox, { backgroundColor: ClubColors.white }]}>
                  <Ionicons name={svc.iconName} size={20} color={svc.tintFg} />
                </View>
                <Text style={styles.priceLabel}>₱{lobby.pricePerSlot}/mo</Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      {/* Zero-Custody Trust Note */}
      <View style={styles.custodyNote}>
        <Ionicons name="shield-checkmark-outline" size={16} color={ClubColors.olive} />
        <Text style={styles.custodyText}>
          Buddy Bundle never holds funds (₱0.00 custody). Pay Hosts directly via GCash or Maya.
        </Text>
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
    paddingBottom: 32,
  },
  hostStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: ClubRadii.pill,
    marginBottom: 14,
  },
  hostStripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hostDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ClubColors.amber,
  },
  hostStripText: {
    color: ClubColors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  hostStripSwitch: {
    color: ClubColors.amber,
    fontSize: 12,
    fontWeight: '700',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  profileCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ClubColors.cream,
    borderWidth: 2,
    borderColor: ClubColors.creamBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: ClubColors.olive,
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.3,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  regionText: {
    fontSize: 12,
    color: ClubColors.inkMuted,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: ClubColors.cream,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: ClubRadii.pill,
  },
  streakCount: {
    fontSize: 14,
    fontWeight: '800',
    color: ClubColors.ink,
    fontVariant: ['tabular-nums'],
  },
  flashCard: {
    backgroundColor: ClubColors.amber,
    borderRadius: ClubRadii.xl,
    borderWidth: 2,
    borderColor: ClubColors.ink,
    padding: 16,
    marginBottom: 14,
  },
  flashTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flashTimerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: ClubRadii.pill,
  },
  flashTimerText: {
    color: ClubColors.white,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  flashLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  flashTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.3,
    marginTop: 10,
  },
  flashSub: {
    fontSize: 12,
    color: 'rgba(19, 18, 18, 0.78)',
    marginTop: 3,
  },
  flashActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 13,
  },
  flashPrimaryBtn: {
    flex: 1,
    height: 42,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashPrimaryBtnText: {
    color: ClubColors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  flashSecondaryBtn: {
    height: 42,
    paddingHorizontal: 18,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashSecondaryBtnText: {
    color: ClubColors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  oliveHero: {
    backgroundColor: ClubColors.olive,
    borderRadius: ClubRadii.xl,
    padding: 18,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  oliveLeft: {
    flex: 1,
  },
  oliveOverline: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  oliveTitle: {
    color: ClubColors.white,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 3,
  },
  oliveSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    marginTop: 4,
  },
  oliveCta: {
    alignSelf: 'flex-start',
    marginTop: 12,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  oliveCtaText: {
    color: ClubColors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  oliveBadgeBox: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  oliveBadgeText: {
    color: ClubColors.white,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.2,
  },
  sectionMeta: {
    fontSize: 12,
    color: ClubColors.inkMuted,
  },
  lobbyList: {
    gap: 11,
  },
  creamCard: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  creamCardLeft: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  alertTag: {
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: ClubRadii.pill,
  },
  alertTagText: {
    color: ClubColors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    marginTop: 4,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  progressTrack: {
    flex: 1,
    maxWidth: 120,
    height: 5,
    borderRadius: 999,
    backgroundColor: ClubColors.creamTrack,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressCount: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  creamCardRight: {
    alignItems: 'flex-end',
    gap: 7,
  },
  serviceIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: ClubColors.ink,
    fontVariant: ['tabular-nums'],
  },
  custodyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
    padding: 13,
    borderRadius: ClubRadii.md,
    backgroundColor: ClubColors.oliveSoft,
  },
  custodyText: {
    flex: 1,
    fontSize: 12,
    color: ClubColors.olive,
    fontWeight: '600',
    lineHeight: 17,
  },
});
