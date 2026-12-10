import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';
import { MemberStatus, PH_SERVICES } from '@/data/mock-data';

function getStatusPill(status: MemberStatus): { label: string; bg: string; fg: string } {
  switch (status) {
    case 'host':
      return { label: 'Host', bg: ClubColors.ink, fg: ClubColors.white };
    case 'paid':
      return { label: 'Paid', bg: ClubColors.successSoft, fg: ClubColors.success };
    case 'grace':
      return { label: 'T-72h Grace', bg: ClubColors.amberSoft, fg: '#9A6700' };
    case 'dropped':
      return { label: 'Dropped (+1 Strike)', bg: ClubColors.urgentSoft, fg: ClubColors.urgent };
    case 'receipt_uploaded':
      return { label: 'Receipt Sent', bg: ClubColors.amber, fg: ClubColors.ink };
    case 'pending_invite':
      return { label: 'Invite Next', bg: ClubColors.oliveSoft, fg: ClubColors.olive };
    default:
      return { label: 'Reserved · ₱0', bg: ClubColors.white, fg: ClubColors.inkMuted };
  }
}

export default function LobbyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user,
    role,
    setRole,
    lobbies,
    joinOpenLobby,
    openP2PSheet,
    hostConfirmReceipt,
    hostMarkDefaulterRemoved,
    hostSendInvite,
    memberConfirmAccess,
  } = useBuddyBundle();

  const lobby = lobbies.find((l) => l.id === id);

  if (!lobby) {
    return (
      <View style={[styles.emptyWrap, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.emptyTitle}>Lobby not found</Text>
        <PressableScale onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Go back</Text>
        </PressableScale>
      </View>
    );
  }

  const svc = PH_SERVICES[lobby.serviceId];
  const userSeat = lobby.members.find((m) => m.name === user.name);
  const isHostView = role === 'host';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 10, 20) }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <PressableScale onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={20} color={ClubColors.ink} />
        </PressableScale>
        <Text style={styles.topTitle}>{svc.name}</Text>
        <PressableScale
          onPress={() => setRole(isHostView ? 'member' : 'host')}
          style={styles.rolePill}
        >
          <Text style={styles.rolePillText}>{isHostView ? 'Host' : 'Member'}</Text>
        </PressableScale>
      </View>

      {/* Olive Hero Summary */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroServiceBadge}>
            <Ionicons name={svc.iconName} size={18} color={ClubColors.ink} />
            <Text style={styles.heroServiceText}>
              {lobby.pricingMode === 'official' ? 'Official Split' : 'Custom Price'}
            </Text>
          </View>
          <View style={styles.seatPill}>
            <Text style={styles.seatPillText}>
              {lobby.members.length}/{lobby.slotsTotal} seats
            </Text>
          </View>
        </View>

        <Text style={styles.heroPrice}>
          ₱{lobby.pricePerSlot}.00<Text style={styles.heroPer}> /mo</Text>
        </Text>
        <Text style={styles.heroMeta}>
          Host: {lobby.hostName} ({lobby.hostRating}★ · {lobby.hostCycles} cycles) · Renews {lobby.renewalDay}
        </Text>

        <View style={styles.heroFooter}>
          <Ionicons name="shield-checkmark-outline" size={14} color={ClubColors.white} />
          <Text style={styles.heroFooterText}>
            PH Floating Pool Safety Net: High coverage ({svc.poolWaiting} waiting)
          </Text>
        </View>
      </View>

      {/* Dynamic Contextual Safety Net / Swap Action Banner */}
      {lobby.status === 'launch_lock' && userSeat?.status === 'reserved' ? (
        <View style={styles.amberBanner}>
          <Text style={styles.bannerTitle}>Launch Lock · Lobby Hit {lobby.slotsTotal}/{lobby.slotsTotal}!</Text>
          <Text style={styles.bannerSub}>
            Send ₱{lobby.pricePerSlot} directly to {lobby.hostName} via GCash/Maya so they can activate {svc.name}.
          </Text>
          <PressableScale
            onPress={() => openP2PSheet(lobby.id, 'join_active')}
            style={styles.darkBtn}
          >
            <Text style={styles.darkBtnText}>Pay ₱{lobby.pricePerSlot} via GCash / QR Ph</Text>
          </PressableScale>
        </View>
      ) : null}

      {lobby.swapState === 'grace' ? (
        <View style={styles.creamBanner}>
          <Text style={styles.bannerTitle}>T-72h Grace Window Active</Text>
          <Text style={styles.bannerSub}>
            Marco R. missed payment. Standby #1 in the PH Floating Pool has been alerted as automatic backup.
          </Text>
        </View>
      ) : null}

      {lobby.swapState === 'flash_claim' && !isHostView ? (
        <View style={styles.amberBanner}>
          <Text style={styles.bannerTitle}>15-Min Flash-Claim Seat Open</Text>
          <Text style={styles.bannerSub}>
            Marco R. was dropped at T-24h. Pay {lobby.hostName} directly via GCash QR to claim this seat.
          </Text>
          <PressableScale
            onPress={() => openP2PSheet(lobby.id, 'flash_claim')}
            style={styles.darkBtn}
          >
            <Text style={styles.darkBtnText}>Claim Seat &amp; Pay ₱{lobby.pricePerSlot}</Text>
          </PressableScale>
        </View>
      ) : null}

      {lobby.swapState === 'awaiting_host_confirm' ? (
        isHostView ? (
          <View style={styles.amberBanner}>
            <Text style={styles.bannerTitle}>Standby #1 Paid via GCash (24h SLA)</Text>
            <Text style={styles.bannerSub}>
              OCR verified Ref {lobby.receiptRef} · ₱{lobby.pricePerSlot}.00 received directly in your wallet.
            </Text>
            <PressableScale onPress={() => hostConfirmReceipt(lobby.id)} style={styles.darkBtn}>
              <Text style={styles.darkBtnText}>1. Confirm Payment Received</Text>
            </PressableScale>
          </View>
        ) : (
          <View style={styles.creamBanner}>
            <Text style={styles.bannerTitle}>Receipt Sent to {lobby.hostName}</Text>
            <Text style={styles.bannerSub}>
              Ref {lobby.receiptRef} submitted. Tap "Member" in the top-right to switch to Host View and test the 2-step Swap Checklist!
            </Text>
          </View>
        )
      ) : null}

      {lobby.swapState === 'awaiting_invite' ? (
        isHostView ? (
          <View style={styles.amberBanner}>
            <Text style={styles.bannerTitle}>Host 2-Step Swap Checklist (24h SLA)</Text>
            <PressableScale
              onPress={() => hostMarkDefaulterRemoved(lobby.id)}
              style={[
                styles.checkStep,
                lobby.defaulterRemoved && { backgroundColor: ClubColors.olive },
              ]}
            >
              <Text
                style={[
                  styles.checkStepText,
                  lobby.defaulterRemoved && { color: ClubColors.white },
                ]}
              >
                Step 1: Remove Marco R. on {svc.shortName}
              </Text>
              <Ionicons
                name={lobby.defaulterRemoved ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={lobby.defaulterRemoved ? ClubColors.white : ClubColors.ink}
              />
            </PressableScale>

            <PressableScale
              disabled={!lobby.defaulterRemoved}
              onPress={() => hostSendInvite(lobby.id)}
              style={styles.darkBtn}
            >
              <Text style={styles.darkBtnText}>Step 2: Send Invite Link to {user.name}</Text>
            </PressableScale>
          </View>
        ) : (
          <View style={styles.creamBanner}>
            <Text style={styles.bannerTitle}>Payment Confirmed</Text>
            <Text style={styles.bannerSub}>
              {lobby.hostName} is removing the previous member and sending your invite link.
            </Text>
          </View>
        )
      ) : null}

      {lobby.swapState === 'awaiting_member_confirm' ? (
        !isHostView ? (
          <View style={styles.amberBanner}>
            <Text style={styles.bannerTitle}>Invite Link Received!</Text>
            <Text style={styles.bannerSub}>
              Confirm once your {svc.name} access is active to update {lobby.hostName}'s reliability streak.
            </Text>
            <PressableScale onPress={() => memberConfirmAccess(lobby.id)} style={styles.darkBtn}>
              <Text style={styles.darkBtnText}>Confirm Access Works</Text>
            </PressableScale>
          </View>
        ) : (
          <View style={styles.creamBanner}>
            <Text style={styles.bannerTitle}>Invite Sent</Text>
            <Text style={styles.bannerSub}>
              Tap "Host" top-right to switch back to Member View and confirm access!
            </Text>
          </View>
        )
      ) : null}

      {lobby.swapState === 'swapped' ? (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={20} color={ClubColors.success} />
          <Text style={styles.successBannerText}>
            Zero-custody auto-swap completed before renewal (₱0 held by Buddy Bundle).
          </Text>
        </View>
      ) : null}

      {/* Roster */}
      <View style={styles.rosterCard}>
        <View style={styles.rosterHeader}>
          <Text style={styles.rosterTitle}>Lobby Roster</Text>
          <Text style={styles.rosterMeta}>Trust Streaks</Text>
        </View>

        <View style={styles.rosterList}>
          {lobby.members.map((m) => {
            const pill = getStatusPill(m.status);
            return (
              <View key={m.id} style={styles.memberRow}>
                <View style={styles.memberLeft}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>{m.initials}</Text>
                  </View>
                  <View>
                    <Text style={styles.memberName}>{m.name}</Text>
                    <Text style={styles.memberStreak}>Streak: {m.streak}</Text>
                  </View>
                </View>
                <View style={[styles.memberPill, { backgroundColor: pill.bg }]}>
                  <Text style={[styles.memberPillText, { color: pill.fg }]}>{pill.label}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Primary Join Action for Open Lobbies */}
      {lobby.status === 'open' && !userSeat ? (
        <PressableScale onPress={() => joinOpenLobby(lobby.id)} style={styles.joinBtn}>
          <Text style={styles.joinBtnText}>
            {lobby.launchMode === 'scratch'
              ? 'Reserve Seat (₱0 until full)'
              : `Join Lobby & Pay ₱${lobby.pricePerSlot} Direct`}
          </Text>
        </PressableScale>
      ) : null}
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
    paddingBottom: 38,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ClubColors.canvas,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  backFallbackBtn: {
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: ClubRadii.pill,
  },
  backFallbackText: {
    color: ClubColors.white,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  rolePill: {
    backgroundColor: ClubColors.cream,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: ClubRadii.pill,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  heroCard: {
    backgroundColor: ClubColors.olive,
    borderRadius: ClubRadii.xl,
    padding: 18,
    marginBottom: 16,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroServiceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ClubColors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: ClubRadii.pill,
  },
  heroServiceText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  seatPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: ClubRadii.pill,
  },
  seatPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.white,
    fontVariant: ['tabular-nums'],
  },
  heroPrice: {
    fontSize: 32,
    fontWeight: '800',
    color: ClubColors.white,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  heroPer: {
    fontSize: 15,
    fontWeight: '500',
  },
  heroMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 4,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  heroFooterText: {
    fontSize: 12,
    color: ClubColors.white,
    fontWeight: '600',
  },
  amberBanner: {
    backgroundColor: ClubColors.amber,
    borderRadius: ClubRadii.lg,
    borderWidth: 2,
    borderColor: ClubColors.ink,
    padding: 16,
    gap: 10,
    marginBottom: 16,
  },
  creamBanner: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.lg,
    padding: 16,
    gap: 4,
    marginBottom: 16,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  bannerSub: {
    fontSize: 12,
    color: 'rgba(19, 18, 18, 0.78)',
    lineHeight: 18,
  },
  checkStep: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: ClubRadii.md,
  },
  checkStepText: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  darkBtn: {
    height: 46,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBtnText: {
    color: ClubColors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: ClubColors.successSoft,
    padding: 14,
    borderRadius: ClubRadii.lg,
    marginBottom: 16,
  },
  successBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.success,
  },
  rosterCard: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.xl,
    padding: 16,
    marginBottom: 16,
  },
  rosterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rosterTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  rosterMeta: {
    fontSize: 12,
    color: ClubColors.inkMuted,
  },
  rosterList: {
    gap: 10,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.white,
    padding: 12,
    borderRadius: ClubRadii.md,
    gap: 10,
  },
  memberLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  memberAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  memberName: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  memberStreak: {
    fontSize: 11,
    color: ClubColors.inkMuted,
    marginTop: 1,
  },
  memberPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: ClubRadii.pill,
  },
  memberPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  joinBtn: {
    height: 52,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinBtnText: {
    color: ClubColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
