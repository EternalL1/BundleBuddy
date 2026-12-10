import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';

import {
  createInitialFlashClaim,
  createInitialLobbies,
  FlashClaimAlert,
  INITIAL_USER,
  JoinMode,
  LaunchMode,
  Lobby,
  PH_SERVICES,
  PricingMode,
  ServiceId,
  StandbyEntry,
} from '@/data/mock-data';

export interface CreateLobbyInput {
  serviceId: ServiceId;
  launchMode: LaunchMode;
  pricingMode: PricingMode;
  customPrice?: number;
  payoutMethod: string;
  joinMode: JoinMode;
  floatingPoolEnabled: boolean;
}

interface BuddyBundleContextValue {
  user: typeof INITIAL_USER;
  role: 'member' | 'host';
  setRole: (role: 'member' | 'host') => void;
  regionVerified: boolean;
  regionModalVisible: boolean;
  confirmRegionVerification: () => void;
  closeRegionModal: () => void;
  requireRegionThen: (action: () => void) => void;
  lobbies: Lobby[];
  standbyEntry: StandbyEntry | null;
  flashClaim: FlashClaimAlert | null;
  activeP2PLobbyId: string | null;
  activeP2PMode: 'flash_claim' | 'join_active';
  openP2PSheet: (lobbyId: string, mode: 'flash_claim' | 'join_active') => void;
  closeP2PSheet: () => void;
  submitP2PReceipt: (lobbyId: string, mode: 'flash_claim' | 'join_active') => void;
  joinOpenLobby: (lobbyId: string) => void;
  joinStandbyPool: (serviceId: ServiceId, maxPrice: number, priorityPass: boolean) => void;
  togglePauseStandby: () => void;
  leaveStandbyPool: () => void;
  createLobby: (input: CreateLobbyInput) => Lobby;
  skipFlashClaim: () => void;
  hostConfirmReceipt: (lobbyId: string) => void;
  hostMarkDefaulterRemoved: (lobbyId: string) => void;
  hostSendInvite: (lobbyId: string) => void;
  memberConfirmAccess: (lobbyId: string) => void;
  // Simulator helpers (accessible in Profile to test the entire Safety Net loop on device)
  triggerT72Grace: () => void;
  triggerT24FlashClaim: () => void;
  resetDemo: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const BuddyBundleContext = createContext<BuddyBundleContextValue | null>(null);

export function BuddyBundleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<'member' | 'host'>('member');
  const [regionVerified, setRegionVerified] = useState(false);
  const [regionModalVisible, setRegionModalVisible] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const [lobbies, setLobbies] = useState<Lobby[]>(() => createInitialLobbies());
  const [standbyEntry, setStandbyEntry] = useState<StandbyEntry | null>({
    serviceId: 'spotify',
    maxPrice: 55,
    priorityPass: true,
    position: 1,
    paused: false,
    expiryDays: 30,
  });
  const [flashClaim, setFlashClaim] = useState<FlashClaimAlert | null>(() => createInitialFlashClaim());

  const [activeP2PLobbyId, setActiveP2PLobbyId] = useState<string | null>(null);
  const [activeP2PMode, setActiveP2PMode] = useState<'flash_claim' | 'join_active'>('flash_claim');

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // Tick 15-minute Flash-Claim countdown cleanly once per second
  useEffect(() => {
    if (!flashClaim || flashClaim.status !== 'active') return;
    const id = setInterval(() => {
      setFlashClaim((prev) => {
        if (!prev || prev.status !== 'active') return prev;
        if (prev.secondsLeft <= 1) {
          return { ...prev, secondsLeft: 0, status: 'cascaded' };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [flashClaim?.status]);

  const requireRegionThen = useCallback(
    (action: () => void) => {
      if (regionVerified) {
        action();
        return;
      }
      pendingActionRef.current = action;
      setRegionModalVisible(true);
    },
    [regionVerified]
  );

  const confirmRegionVerification = useCallback(() => {
    setRegionVerified(true);
    setRegionModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('Verified for Philippines · Locked 60d');
    const fn = pendingActionRef.current;
    pendingActionRef.current = null;
    if (fn) fn();
  }, [showToast]);

  const closeRegionModal = useCallback(() => {
    pendingActionRef.current = null;
    setRegionModalVisible(false);
  }, []);

  const openP2PSheet = useCallback(
    (lobbyId: string, mode: 'flash_claim' | 'join_active') => {
      requireRegionThen(() => {
        setActiveP2PLobbyId(lobbyId);
        setActiveP2PMode(mode);
      });
    },
    [requireRegionThen]
  );

  const closeP2PSheet = useCallback(() => {
    setActiveP2PLobbyId(null);
  }, []);

  const submitP2PReceipt = useCallback(
    (lobbyId: string, mode: 'flash_claim' | 'join_active') => {
      const refNum = '9018-4421-8812';
      setActiveP2PLobbyId(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      if (mode === 'flash_claim') {
        setFlashClaim((prev) => (prev ? { ...prev, status: 'claimed' } : null));
        setStandbyEntry(null);
      }

      setLobbies((prev) =>
        prev.map((l) => {
          if (l.id !== lobbyId) return l;
          const nextMembers = [...l.members];
          if (mode === 'flash_claim') {
            const dropIdx = nextMembers.findIndex((m) => m.status === 'dropped' || m.name === 'Marco R.');
            const userEntry = {
              id: 'u-alex',
              name: INITIAL_USER.name,
              initials: INITIAL_USER.initials,
              role: 'Member' as const,
              status: 'receipt_uploaded' as const,
              streak: '9/9',
            };
            if (dropIdx >= 0) nextMembers[dropIdx] = userEntry;
            else nextMembers.push(userEntry);
            return {
              ...l,
              receiptRef: refNum,
              swapState: 'awaiting_host_confirm',
              members: nextMembers,
            };
          } else {
            const existingIdx = nextMembers.findIndex((m) => m.name === INITIAL_USER.name);
            if (existingIdx >= 0) {
              nextMembers[existingIdx] = { ...nextMembers[existingIdx], status: 'receipt_uploaded' };
            } else {
              nextMembers.push({
                id: 'u-alex',
                name: INITIAL_USER.name,
                initials: INITIAL_USER.initials,
                role: 'Member',
                status: 'receipt_uploaded',
                streak: '9/9',
              });
            }
            return {
              ...l,
              receiptRef: refNum,
              status: nextMembers.length >= l.slotsTotal ? 'full' : l.status,
              members: nextMembers,
            };
          }
        })
      );

      showToast('Receipt sent directly to Host · ₱0 held');
    },
    [showToast]
  );

  const joinOpenLobby = useCallback(
    (lobbyId: string) => {
      requireRegionThen(() => {
        const target = lobbies.find((l) => l.id === lobbyId);
        if (!target) return;
        const alreadyIn = target.members.some((m) => m.name === INITIAL_USER.name);
        if (alreadyIn) {
          if (target.status === 'launch_lock') {
            setActiveP2PLobbyId(lobbyId);
            setActiveP2PMode('join_active');
          } else {
            showToast('You already hold a seat in this lobby');
          }
          return;
        }
        if (target.launchMode === 'scratch') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          setLobbies((prev) =>
            prev.map((l) => {
              if (l.id !== lobbyId) return l;
              const updatedMembers = [
                ...l.members,
                {
                  id: 'u-alex',
                  name: INITIAL_USER.name,
                  initials: INITIAL_USER.initials,
                  role: 'Member' as const,
                  status: 'reserved' as const,
                  streak: '9/9',
                },
              ];
              const isNowFull = updatedMembers.length >= l.slotsTotal;
              return {
                ...l,
                status: isNowFull ? 'launch_lock' : 'open',
                members: updatedMembers,
              };
            })
          );
          const willFill = target.members.length + 1 >= target.slotsTotal;
          showToast(willFill ? 'Lobby hit 6/6! Launch Lock started.' : 'Seat reserved · ₱0 due until full');
        } else {
          setActiveP2PLobbyId(lobbyId);
          setActiveP2PMode('join_active');
        }
      });
    },
    [lobbies, requireRegionThen, showToast]
  );

  const joinStandbyPool = useCallback(
    (serviceId: ServiceId, maxPrice: number, priorityPass: boolean) => {
      requireRegionThen(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        const position = priorityPass ? 1 : 3;
        setStandbyEntry({
          serviceId,
          maxPrice,
          priorityPass,
          position,
          paused: false,
          expiryDays: 30,
        });
        showToast(`Queued #${position} in ${PH_SERVICES[serviceId].shortName} PH Pool`);
      });
    },
    [requireRegionThen, showToast]
  );

  const togglePauseStandby = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setStandbyEntry((prev) => (prev ? { ...prev, paused: !prev.paused } : null));
  }, []);

  const leaveStandbyPool = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setStandbyEntry(null);
    showToast('Left PH Standby Pool');
  }, [showToast]);

  const createLobby = useCallback(
    (input: CreateLobbyInput): Lobby => {
      const svc = PH_SERVICES[input.serviceId];
      const maxCap = Math.round(svc.officialSplit * 1.2);
      const price =
        input.pricingMode === 'official'
          ? svc.officialSplit
          : Math.min(Math.max(10, input.customPrice ?? svc.officialSplit), maxCap);

      const newLobby: Lobby = {
        id: `lob-custom-${Date.now()}`,
        serviceId: input.serviceId,
        hostName: INITIAL_USER.name,
        hostInitials: INITIAL_USER.initials,
        hostRating: 'New',
        hostCycles: 0,
        hostPayoutMethod: input.payoutMethod || INITIAL_USER.gcashHandle,
        launchMode: input.launchMode,
        pricingMode: input.pricingMode,
        pricePerSlot: price,
        renewalDay: input.launchMode === 'scratch' ? 'Starts when full' : '28 Dec',
        joinMode: input.joinMode,
        floatingPoolEnabled: input.floatingPoolEnabled,
        slotsTotal: svc.slots,
        isUserHosted: true,
        status: 'open',
        swapState: 'healthy',
        receiptRef: null,
        defaulterRemoved: false,
        inviteSent: false,
        members: [
          {
            id: 'h-alex',
            name: INITIAL_USER.name,
            initials: INITIAL_USER.initials,
            role: 'Host',
            status: 'host',
            streak: 'New',
          },
        ],
      };

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setLobbies((prev) => [newLobby, ...prev]);
      showToast(`${svc.shortName} lobby posted · Zero KYC`);
      return newLobby;
    },
    [showToast]
  );

  const skipFlashClaim = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFlashClaim((prev) => (prev ? { ...prev, status: 'cascaded' } : null));
    setStandbyEntry((prev) => (prev ? { ...prev, position: 2 } : null));
    showToast('Skipped · Cascaded to Standby #2 (Nica R.)');
  }, [showToast]);

  const hostConfirmReceipt = useCallback(
    (lobbyId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setLobbies((prev) =>
        prev.map((l) => {
          if (l.id !== lobbyId) return l;
          return {
            ...l,
            swapState: 'awaiting_invite',
            members: l.members.map((m) =>
              m.status === 'receipt_uploaded' ? { ...m, status: 'pending_invite' } : m
            ),
          };
        })
      );
      showToast('Receipt confirmed · Complete 2-step swap');
    },
    [showToast]
  );

  const hostMarkDefaulterRemoved = useCallback((lobbyId: string) => {
    Haptics.selectionAsync().catch(() => {});
    setLobbies((prev) => prev.map((l) => (l.id === lobbyId ? { ...l, defaulterRemoved: true } : l)));
  }, []);

  const hostSendInvite = useCallback(
    (lobbyId: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setLobbies((prev) =>
        prev.map((l) => (l.id === lobbyId ? { ...l, inviteSent: true, swapState: 'awaiting_member_confirm' } : l))
      );
      showToast('Invite sent · Awaiting member confirmation');
    },
    [showToast]
  );

  const memberConfirmAccess = useCallback(
    (lobbyId: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setLobbies((prev) =>
        prev.map((l) => {
          if (l.id !== lobbyId) return l;
          return {
            ...l,
            swapState: 'swapped',
            hostCycles: l.hostCycles + 1,
            members: l.members.map((m) => (m.name === INITIAL_USER.name ? { ...m, status: 'paid' } : m)),
          };
        })
      );
      showToast('Access confirmed · Auto-swap complete');
    },
    [showToast]
  );

  const triggerT72Grace = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setLobbies((prev) =>
      prev.map((l) =>
        l.id === 'lob-spotify-1'
          ? {
              ...l,
              swapState: 'grace',
              members: l.members.map((m) => (m.name === 'Marco R.' ? { ...m, status: 'grace' } : m)),
            }
          : l
      )
    );
    setFlashClaim({
      lobbyId: 'lob-spotify-1',
      serviceId: 'spotify',
      hostName: 'Bea Santos',
      hostRating: '4.9',
      amount: 45,
      secondsLeft: 48 * 3600,
      status: 'heads_up',
    });
    showToast('T-72h Grace triggered · Standby #1 alerted');
  }, [showToast]);

  const triggerT24FlashClaim = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setLobbies((prev) =>
      prev.map((l) =>
        l.id === 'lob-spotify-1'
          ? {
              ...l,
              swapState: 'flash_claim',
              members: l.members.map((m) => (m.name === 'Marco R.' ? { ...m, status: 'dropped' } : m)),
            }
          : l
      )
    );
    setFlashClaim(createInitialFlashClaim());
    showToast('T-24h Flash-Claim fired (15m timer)');
  }, [showToast]);

  const resetDemo = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setRole('member');
    setRegionVerified(false);
    setRegionModalVisible(false);
    setActiveP2PLobbyId(null);
    setLobbies(createInitialLobbies());
    setStandbyEntry({
      serviceId: 'spotify',
      maxPrice: 55,
      priorityPass: true,
      position: 1,
      paused: false,
      expiryDays: 30,
    });
    setFlashClaim(createInitialFlashClaim());
    showToast('Buddy Bundle demo reset');
  }, [showToast]);

  return (
    <BuddyBundleContext.Provider
      value={{
        user: INITIAL_USER,
        role,
        setRole,
        regionVerified,
        regionModalVisible,
        confirmRegionVerification,
        closeRegionModal,
        requireRegionThen,
        lobbies,
        standbyEntry,
        flashClaim,
        activeP2PLobbyId,
        activeP2PMode,
        openP2PSheet,
        closeP2PSheet,
        submitP2PReceipt,
        joinOpenLobby,
        joinStandbyPool,
        togglePauseStandby,
        leaveStandbyPool,
        createLobby,
        skipFlashClaim,
        hostConfirmReceipt,
        hostMarkDefaulterRemoved,
        hostSendInvite,
        memberConfirmAccess,
        triggerT72Grace,
        triggerT24FlashClaim,
        resetDemo,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </BuddyBundleContext.Provider>
  );
}

export function useBuddyBundle() {
  const ctx = useContext(BuddyBundleContext);
  if (!ctx) throw new Error('useBuddyBundle must be used inside BuddyBundleProvider');
  return ctx;
}
