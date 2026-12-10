import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';
import { PH_SERVICES, ServiceId } from '@/data/mock-data';

const SERVICE_LIST = Object.values(PH_SERVICES);
const CAP_BUMPS = [0, 10, 20];

export default function StandbyScreen() {
  const insets = useSafeAreaInsets();
  const { standbyEntry, joinStandbyPool, togglePauseStandby, leaveStandbyPool } = useBuddyBundle();

  const [selectedService, setSelectedService] = useState<ServiceId>('spotify');
  const [capBump, setCapBump] = useState<number>(10);
  const [priorityPass, setPriorityPass] = useState<boolean>(true);

  const chosen = PH_SERVICES[selectedService];
  const maxPrice = chosen.officialSplit + capBump;

  if (standbyEntry) {
    const activeSvc = PH_SERVICES[standbyEntry.serviceId];
    return (
      <ScrollView
        style={styles.whiteScreen}
        contentContainerStyle={[styles.whiteContent, { paddingTop: Math.max(insets.top + 14, 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>PH Standby Pool</Text>
        <Text style={styles.pageSub}>Zero upfront custody · 15-minute GCash Flash-Claim</Text>

        <View style={styles.activeQueueCard}>
          <View style={styles.activeBadgeRow}>
            <View style={styles.statusChip}>
              <Text style={styles.statusChipText}>
                {standbyEntry.paused ? 'Snoozed' : 'Active in PH Pool'}
              </Text>
            </View>
            <Text style={styles.expiryText}>Auto-expires {standbyEntry.expiryDays}d</Text>
          </View>

          <Text style={styles.rankNumber}>#{standbyEntry.position}</Text>
          <Text style={styles.rankService}>{activeSvc.name} · Philippines</Text>
          <Text style={styles.rankCap}>Max cap ₱{standbyEntry.maxPrice}/mo · ₱0.00 held</Text>
        </View>

        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Match delivery</Text>
            <Text style={styles.detailVal}>15-Min Flash-Claim Push</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Priority Standby Pass</Text>
            <Text style={styles.detailVal}>
              {standbyEntry.priorityPass ? 'Active (Front of line)' : 'Standard queue'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Cooldown warning</Text>
            <Text style={styles.detailVal}>{activeSvc.cooldownNote}</Text>
          </View>
        </View>

        <View style={styles.queueActions}>
          <PressableScale onPress={togglePauseStandby} style={styles.secondaryFullBtn}>
            <Text style={styles.secondaryFullBtnText}>
              {standbyEntry.paused ? 'Resume queue spot' : 'Snooze without losing rank'}
            </Text>
          </PressableScale>
          <PressableScale onPress={leaveStandbyPool} style={styles.leaveBtn}>
            <Text style={styles.leaveBtnText}>Leave PH Standby Pool</Text>
          </PressableScale>
        </View>
      </ScrollView>
    );
  }

  // Signature Club Sunny Amber (#F6BC57) 2x2 Service Picker
  return (
    <ScrollView
      style={styles.amberScreen}
      contentContainerStyle={[styles.amberContent, { paddingTop: Math.max(insets.top + 14, 24) }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.amberHeader}>
        <Text style={styles.amberTitle}>PH Standby Pool</Text>
        <View style={styles.zeroPill}>
          <Text style={styles.zeroPillText}>₱0 now</Text>
        </View>
      </View>

      <View style={styles.promptBubble}>
        <Text style={styles.promptHeading}>Which plan do you want first dibs on?</Text>
        <Text style={styles.promptSub}>
          When any verified PH Host has a missed renewal at T-24h, you get a 15-min Flash-Claim push.
        </Text>
      </View>

      {/* 2x2 Chunky White Selection Tiles with Crisp #131212 Active Outline */}
      <View style={styles.grid2x2}>
        {SERVICE_LIST.map((svc) => {
          const isSelected = svc.id === selectedService;
          return (
            <PressableScale
              key={svc.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedService(svc.id);
              }}
              style={[styles.serviceTile, isSelected && styles.serviceTileActive]}
            >
              <View style={[styles.tileIconWrap, { backgroundColor: svc.tintBg }]}>
                <Ionicons name={svc.iconName} size={24} color={svc.tintFg} />
              </View>
              <Text style={styles.tileName}>{svc.shortName}</Text>
              <Text style={styles.tilePrice}>₱{svc.officialSplit}/mo</Text>
              <Text style={styles.tileWaiting}>{svc.poolWaiting} waiting</Text>
            </PressableScale>
          );
        })}
      </View>

      {/* Max Price Cap & Priority Pass Controls */}
      <View style={styles.configCard}>
        <View style={styles.configHeader}>
          <Text style={styles.configLabel}>Max price cap</Text>
          <Text style={styles.configPrice}>₱{maxPrice}/mo</Text>
        </View>
        <View style={styles.capRow}>
          {CAP_BUMPS.map((bump) => {
            const active = capBump === bump;
            return (
              <PressableScale
                key={bump}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setCapBump(bump);
                }}
                style={[styles.capPill, active && styles.capPillActive]}
              >
                <Text style={[styles.capPillText, active && styles.capPillTextActive]}>
                  {bump === 0 ? 'Official only' : `+₱${bump} buffer`}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        <View style={styles.priorityRow}>
          <View style={styles.priorityTextWrap}>
            <Text style={styles.priorityTitle}>Priority Standby Pass (₱49/mo)</Text>
            <Text style={styles.prioritySub}>Jump to #1 in the PH Pool + OCR receipt check</Text>
          </View>
          <Switch
            value={priorityPass}
            onValueChange={(v) => {
              Haptics.selectionAsync().catch(() => {});
              setPriorityPass(v);
            }}
            trackColor={{ false: ClubColors.creamTrack, true: ClubColors.olive }}
            thumbColor={ClubColors.white}
          />
        </View>
      </View>

      <PressableScale
        onPress={() => joinStandbyPool(selectedService, maxPrice, priorityPass)}
        style={styles.joinPrimaryBtn}
      >
        <Text style={styles.joinPrimaryBtnText}>
          Join {chosen.shortName} PH Pool (₱0 upfront)
        </Text>
      </PressableScale>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  amberScreen: {
    flex: 1,
    backgroundColor: ClubColors.amber,
  },
  amberContent: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  amberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  amberTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.4,
  },
  zeroPill: {
    backgroundColor: ClubColors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: ClubRadii.pill,
  },
  zeroPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  promptBubble: {
    backgroundColor: ClubColors.white,
    borderRadius: ClubRadii.xl,
    padding: 18,
    marginBottom: 16,
  },
  promptHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  promptSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  grid2x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  serviceTile: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: ClubColors.white,
    borderRadius: ClubRadii.lg,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2.5,
    borderColor: 'transparent',
  },
  serviceTileActive: {
    borderColor: ClubColors.ink,
  },
  tileIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileName: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  tilePrice: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  tileWaiting: {
    fontSize: 11,
    color: ClubColors.inkMuted,
    marginTop: 2,
  },
  configCard: {
    backgroundColor: ClubColors.white,
    borderRadius: ClubRadii.lg,
    padding: 16,
    gap: 12,
    marginBottom: 16,
  },
  configHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  configPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: ClubColors.olive,
    fontVariant: ['tabular-nums'],
  },
  capRow: {
    flexDirection: 'row',
    gap: 8,
  },
  capPill: {
    flex: 1,
    height: 36,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capPillActive: {
    backgroundColor: ClubColors.ink,
  },
  capPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  capPillTextActive: {
    color: ClubColors.white,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: ClubColors.hairline,
  },
  priorityTextWrap: {
    flex: 1,
  },
  priorityTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  prioritySub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    marginTop: 2,
  },
  joinPrimaryBtn: {
    height: 52,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinPrimaryBtnText: {
    color: ClubColors.white,
    fontSize: 15,
    fontWeight: '800',
  },

  // Active Queue State (White Canvas)
  whiteScreen: {
    flex: 1,
    backgroundColor: ClubColors.canvas,
  },
  whiteContent: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.4,
  },
  pageSub: {
    fontSize: 13,
    color: ClubColors.inkMuted,
    marginTop: 3,
    marginBottom: 18,
  },
  activeQueueCard: {
    backgroundColor: ClubColors.olive,
    borderRadius: ClubRadii.xl,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  activeBadgeRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statusChip: {
    backgroundColor: ClubColors.amber,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: ClubRadii.pill,
  },
  statusChipText: {
    color: ClubColors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  expiryText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    fontWeight: '600',
  },
  rankNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: ClubColors.white,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  rankService: {
    fontSize: 16,
    fontWeight: '700',
    color: ClubColors.white,
    marginTop: 2,
  },
  rankCap: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  detailCard: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.lg,
    padding: 16,
    gap: 12,
    marginBottom: 18,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  detailLabel: {
    fontSize: 13,
    color: ClubColors.inkMuted,
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
    flexShrink: 1,
    textAlign: 'right',
  },
  queueActions: {
    gap: 10,
  },
  secondaryFullBtn: {
    height: 48,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryFullBtnText: {
    color: ClubColors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  leaveBtn: {
    height: 46,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.urgentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaveBtnText: {
    color: ClubColors.urgent,
    fontSize: 14,
    fontWeight: '700',
  },
});
