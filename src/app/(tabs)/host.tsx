import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';
import { JoinMode, LaunchMode, PH_SERVICES, PricingMode, ServiceId } from '@/data/mock-data';

const SERVICE_LIST = Object.values(PH_SERVICES);

export default function HostScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, requireRegionThen, createLobby } = useBuddyBundle();

  const [serviceId, setServiceId] = useState<ServiceId>('spotify');
  const [launchMode, setLaunchMode] = useState<LaunchMode>('active');
  const [pricingMode, setPricingMode] = useState<PricingMode>('official');
  const [customPriceText, setCustomPriceText] = useState<string>('45');
  const [payoutMethod, setPayoutMethod] = useState<string>(user.gcashHandle);
  const [joinMode, setJoinMode] = useState<JoinMode>('instant');
  const [floatingPoolEnabled, setFloatingPoolEnabled] = useState<boolean>(true);

  const svc = PH_SERVICES[serviceId];
  const maxCustomCap = Math.round(svc.officialSplit * 1.2);

  const handleSelectService = (id: ServiceId) => {
    Haptics.selectionAsync().catch(() => {});
    setServiceId(id);
    setCustomPriceText(String(PH_SERVICES[id].officialSplit));
  };

  const handlePost = () => {
    requireRegionThen(() => {
      const parsed = Number(customPriceText) || svc.officialSplit;
      const created = createLobby({
        serviceId,
        launchMode,
        pricingMode,
        customPrice: parsed,
        payoutMethod: payoutMethod.trim() || user.gcashHandle,
        joinMode,
        floatingPoolEnabled,
      });
      router.push(`/lobby/${created.id}`);
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top + 14, 24) }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Post a PH Lobby</Text>
      <Text style={styles.subtitle}>Zero Host KYC · Members pay your GCash or Maya directly</Text>

      {/* Plan Picker */}
      <Text style={styles.label}>1. Choose subscription plan</Text>
      <View style={styles.planGrid}>
        {SERVICE_LIST.map((item) => {
          const active = item.id === serviceId;
          return (
            <PressableScale
              key={item.id}
              onPress={() => handleSelectService(item.id)}
              style={[styles.planTile, active && styles.planTileActive]}
            >
              <View style={[styles.planIcon, { backgroundColor: item.tintBg }]}>
                <Ionicons name={item.iconName} size={18} color={item.tintFg} />
              </View>
              <View style={styles.planMeta}>
                <Text style={styles.planName}>{item.shortName}</Text>
                <Text style={styles.planPrice}>
                  ₱{item.officialSplit}/mo · {item.slots} seats
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      {/* Launch Mode */}
      <Text style={styles.label}>2. Launch mode</Text>
      <View style={styles.twoCol}>
        <PressableScale
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setLaunchMode('active');
          }}
          style={[styles.modeCard, launchMode === 'active' && styles.modeCardActive]}
        >
          <Text style={[styles.modeTitle, launchMode === 'active' && styles.modeTitleActive]}>
            Active Plan
          </Text>
          <Text style={[styles.modeSub, launchMode === 'active' && styles.modeSubActive]}>
            Fill empty seats now
          </Text>
        </PressableScale>

        <PressableScale
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setLaunchMode('scratch');
          }}
          style={[styles.modeCard, launchMode === 'scratch' && styles.modeCardActive]}
        >
          <Text style={[styles.modeTitle, launchMode === 'scratch' && styles.modeTitleActive]}>
            Form From Scratch
          </Text>
          <Text style={[styles.modeSub, launchMode === 'scratch' && styles.modeSubActive]}>
            Start only once full
          </Text>
        </PressableScale>
      </View>

      {/* Pricing Mode */}
      <Text style={styles.label}>3. Pricing per slot</Text>
      <View style={styles.twoCol}>
        <PressableScale
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setPricingMode('official');
          }}
          style={[styles.pillToggle, pricingMode === 'official' && styles.pillToggleActive]}
        >
          <Text style={[styles.pillToggleText, pricingMode === 'official' && styles.pillToggleTextActive]}>
            Official Split (₱{svc.officialSplit})
          </Text>
        </PressableScale>
        <PressableScale
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setPricingMode('custom');
          }}
          style={[styles.pillToggle, pricingMode === 'custom' && styles.pillToggleActive]}
        >
          <Text style={[styles.pillToggleText, pricingMode === 'custom' && styles.pillToggleTextActive]}>
            Custom Price
          </Text>
        </PressableScale>
      </View>

      {pricingMode === 'custom' ? (
        <View style={styles.customBox}>
          <View style={styles.customHeader}>
            <Text style={styles.customLabel}>Custom PHP / slot</Text>
            <Text style={styles.customCap}>Max ₱{maxCustomCap} (120% anti-scalp cap)</Text>
          </View>
          <TextInput
            value={customPriceText}
            onChangeText={setCustomPriceText}
            keyboardType="numeric"
            style={styles.input}
            placeholder={String(svc.officialSplit)}
            placeholderTextColor={ClubColors.inkSubtle}
          />
        </View>
      ) : null}

      {/* Direct Payout Details */}
      <Text style={styles.label}>4. Your GCash / Maya / QR Ph (members only)</Text>
      <TextInput
        value={payoutMethod}
        onChangeText={setPayoutMethod}
        style={styles.input}
        placeholder="GCash · 0917-XXX-XXXX (Name)"
        placeholderTextColor={ClubColors.inkSubtle}
      />

      {/* Join & Safety Net Preferences */}
      <View style={styles.prefsCard}>
        <View style={styles.prefRow}>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>Instant Join</Text>
            <Text style={styles.prefSub}>
              {joinMode === 'instant'
                ? 'Verified PH members join immediately'
                : 'Manual Host approval required'}
            </Text>
          </View>
          <Switch
            value={joinMode === 'instant'}
            onValueChange={(v) => {
              Haptics.selectionAsync().catch(() => {});
              setJoinMode(v ? 'instant' : 'approval');
            }}
            trackColor={{ false: ClubColors.creamTrack, true: ClubColors.olive }}
            thumbColor={ClubColors.white}
          />
        </View>

        <View style={[styles.prefRow, styles.prefRowDivider]}>
          <View style={styles.prefText}>
            <Text style={styles.prefTitle}>PH Floating Pool Safety Net</Text>
            <Text style={styles.prefSub}>Auto-trigger 15-min Flash-Claim if a seat misses T-24h</Text>
          </View>
          <Switch
            value={floatingPoolEnabled}
            onValueChange={(v) => {
              Haptics.selectionAsync().catch(() => {});
              setFloatingPoolEnabled(v);
            }}
            trackColor={{ false: ClubColors.creamTrack, true: ClubColors.olive }}
            thumbColor={ClubColors.white}
          />
        </View>
      </View>

      <PressableScale onPress={handlePost} style={styles.submitBtn}>
        <Text style={styles.submitBtnText}>Post Lobby to PH Feed</Text>
      </PressableScale>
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
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: ClubColors.inkMuted,
    marginTop: 3,
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
    marginBottom: 8,
    marginTop: 4,
  },
  planGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  planTile: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: ClubColors.cream,
    padding: 12,
    borderRadius: ClubRadii.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planTileActive: {
    borderColor: ClubColors.ink,
    backgroundColor: ClubColors.white,
  },
  planIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planMeta: {
    flex: 1,
  },
  planName: {
    fontSize: 13,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  planPrice: {
    fontSize: 11,
    color: ClubColors.inkMuted,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  modeCard: {
    flex: 1,
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.md,
    padding: 13,
  },
  modeCardActive: {
    backgroundColor: ClubColors.olive,
  },
  modeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: ClubColors.ink,
  },
  modeTitleActive: {
    color: ClubColors.white,
  },
  modeSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    marginTop: 2,
  },
  modeSubActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  pillToggle: {
    flex: 1,
    height: 42,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillToggleActive: {
    backgroundColor: ClubColors.ink,
  },
  pillToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  pillToggleTextActive: {
    color: ClubColors.white,
  },
  customBox: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.md,
    padding: 12,
    marginBottom: 14,
    gap: 8,
  },
  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  customCap: {
    fontSize: 11,
    color: ClubColors.inkMuted,
  },
  input: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    fontWeight: '600',
    color: ClubColors.ink,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: ClubColors.creamBorder,
  },
  prefsCard: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.lg,
    padding: 14,
    gap: 12,
    marginBottom: 18,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  prefRowDivider: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: ClubColors.creamBorder,
  },
  prefText: {
    flex: 1,
  },
  prefTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  prefSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    marginTop: 2,
  },
  submitBtn: {
    height: 52,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: ClubColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
