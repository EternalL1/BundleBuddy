import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DragSheet } from '@/components/club/drag-sheet';
import { PressableScale } from '@/components/club/pressable-scale';
import { ClubColors, ClubRadii } from '@/constants/club-theme';
import { useBuddyBundle } from '@/context/buddy-bundle-store';
import { PH_SERVICES } from '@/data/mock-data';

// Crisp stylized QR Ph visual built from pure View cells (zero external asset/SVG dependency)
const QR_MATRIX = [
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 0, 1, 1, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [0, 0, 0, 1, 0, 1, 0, 0, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1],
  [0, 1, 0, 0, 1, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1],
  [1, 1, 1, 0, 1, 1, 1, 0, 1],
];

function QrPhGraphic() {
  return (
    <View style={styles.qrBox}>
      {QR_MATRIX.map((row, rIdx) => (
        <View key={rIdx} style={styles.qrRow}>
          {row.map((cell, cIdx) => (
            <View
              key={cIdx}
              style={[styles.qrCell, { backgroundColor: cell ? ClubColors.ink : 'transparent' }]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export function GlobalClubSheets() {
  const {
    regionModalVisible,
    confirmRegionVerification,
    closeRegionModal,
    activeP2PLobbyId,
    activeP2PMode,
    closeP2PSheet,
    submitP2PReceipt,
    lobbies,
    toastMessage,
  } = useBuddyBundle();

  const activeLobby = activeP2PLobbyId ? lobbies.find((l) => l.id === activeP2PLobbyId) : null;
  const activeService = activeLobby ? PH_SERVICES[activeLobby.serviceId] : null;

  return (
    <>
      {/* 1. Deferred Philippines Region Verification Sheet */}
      <DragSheet visible={regionModalVisible} onClose={closeRegionModal}>
        <View style={styles.sheetHeaderRow}>
          <View style={styles.amberBadge}>
            <Text style={styles.amberBadgeText}>One-Time Check</Text>
          </View>
          <PressableScale onPress={closeRegionModal} style={styles.closeBtn} accessibilityLabel="Close">
            <Ionicons name="close" size={18} color={ClubColors.ink} />
          </PressableScale>
        </View>

        <Text style={styles.sheetTitle}>Verify your region (PH)</Text>
        <Text style={styles.sheetSub}>
          Streaming plans lock family invites by country. We verify once before your first join or lobby post so every invite succeeds.
        </Text>

        <View style={styles.infoStack}>
          <View style={styles.creamRow}>
            <View style={styles.creamRowLeft}>
              <Text style={styles.rowTitle}>GPS &amp; IP Country Match</Text>
              <Text style={styles.rowSub}>Philippines (PH) · No VPN detected</Text>
            </View>
            <View style={styles.successPill}>
              <Text style={styles.successPillText}>Match</Text>
            </View>
          </View>

          <View style={styles.creamRow}>
            <View style={styles.creamRowLeft}>
              <Text style={styles.rowTitle}>Privacy-First Lock</Text>
              <Text style={styles.rowSub}>Only country code (PH) stored — never address</Text>
            </View>
            <Ionicons name="shield-checkmark" size={20} color={ClubColors.olive} />
          </View>
        </View>

        <PressableScale onPress={confirmRegionVerification} style={styles.primaryPillBtn}>
          <Text style={styles.primaryPillBtnText}>Verify &amp; Lock to Philippines (60d)</Text>
        </PressableScale>
      </DragSheet>

      {/* 2. Zero-Custody Direct P2P GCash / Maya / QR Ph Sheet */}
      <DragSheet visible={!!activeLobby} onClose={closeP2PSheet}>
        {activeLobby && activeService && (
          <View>
            <View style={styles.sheetHeaderRow}>
              <View style={styles.oliveBadge}>
                <Ionicons name="shield-checkmark-outline" size={14} color={ClubColors.olive} />
                <Text style={styles.oliveBadgeText}>Direct P2P · ₱0 Held</Text>
              </View>
              <PressableScale onPress={closeP2PSheet} style={styles.closeBtn} accessibilityLabel="Close">
                <Ionicons name="close" size={18} color={ClubColors.ink} />
              </PressableScale>
            </View>

            <View style={styles.payHero}>
              <Text style={styles.payTarget}>
                Pay {activeLobby.hostName} directly · {activeService.name}
              </Text>
              <Text style={styles.payAmount}>₱{activeLobby.pricePerSlot}.00</Text>
              <QrPhGraphic />
              <Text style={styles.payHandle}>{activeLobby.hostPayoutMethod}</Text>
            </View>

            <View style={styles.ocrBox}>
              <View style={styles.ocrRow}>
                <Text style={styles.ocrLabel}>Auto-OCR GCash Ref #</Text>
                <Text style={styles.ocrValue}>9018 4421 8812</Text>
              </View>
              <View style={styles.ocrRow}>
                <Text style={styles.ocrLabel}>Amount Match</Text>
                <Text style={[styles.ocrValue, { color: ClubColors.success }]}>
                  ₱{activeLobby.pricePerSlot}.00 Verified
                </Text>
              </View>
            </View>

            <PressableScale
              onPress={() => submitP2PReceipt(activeLobby.id, activeP2PMode)}
              style={styles.primaryPillBtn}
            >
              <Text style={styles.primaryPillBtnText}>Upload Receipt &amp; Lock Seat</Text>
            </PressableScale>
          </View>
        )}
      </DragSheet>

      {/* 3. Subtle Floating Feedback Toast */}
      {toastMessage ? (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  amberBadge: {
    backgroundColor: ClubColors.amber,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: ClubRadii.pill,
  },
  amberBadgeText: {
    color: ClubColors.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  oliveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: ClubColors.oliveSoft,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: ClubRadii.pill,
  },
  oliveBadgeText: {
    color: ClubColors.olive,
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: ClubColors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -0.4,
  },
  sheetSub: {
    fontSize: 13,
    lineHeight: 19,
    color: ClubColors.inkMuted,
    marginTop: 6,
    marginBottom: 14,
  },
  infoStack: {
    gap: 10,
    marginBottom: 16,
  },
  creamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ClubColors.cream,
    padding: 14,
    borderRadius: ClubRadii.md,
    gap: 12,
  },
  creamRowLeft: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: ClubColors.ink,
  },
  rowSub: {
    fontSize: 12,
    color: ClubColors.inkMuted,
    marginTop: 2,
  },
  successPill: {
    backgroundColor: ClubColors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: ClubRadii.pill,
  },
  successPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.success,
  },
  primaryPillBtn: {
    height: 50,
    borderRadius: ClubRadii.pill,
    backgroundColor: ClubColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPillBtnText: {
    color: ClubColors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  payHero: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  payTarget: {
    fontSize: 13,
    color: ClubColors.inkMuted,
    fontWeight: '500',
  },
  payAmount: {
    fontSize: 34,
    fontWeight: '800',
    color: ClubColors.ink,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
    marginBottom: 12,
  },
  qrBox: {
    padding: 14,
    borderRadius: ClubRadii.lg,
    backgroundColor: ClubColors.cream,
    borderWidth: 1.5,
    borderColor: ClubColors.creamBorder,
    gap: 3,
    marginBottom: 10,
  },
  qrRow: {
    flexDirection: 'row',
    gap: 3,
  },
  qrCell: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  payHandle: {
    fontSize: 12,
    fontWeight: '700',
    color: ClubColors.ink,
    marginBottom: 12,
  },
  ocrBox: {
    backgroundColor: ClubColors.cream,
    borderRadius: ClubRadii.md,
    padding: 14,
    gap: 8,
    marginBottom: 14,
  },
  ocrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ocrLabel: {
    fontSize: 12,
    color: ClubColors.inkMuted,
  },
  ocrValue: {
    fontSize: 13,
    fontWeight: '700',
    color: ClubColors.ink,
    fontVariant: ['tabular-nums'],
  },
  toastWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 98,
    alignItems: 'center',
  },
  toastPill: {
    backgroundColor: ClubColors.ink,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: ClubRadii.pill,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  toastText: {
    color: ClubColors.white,
    fontSize: 13,
    fontWeight: '600',
  },
});
