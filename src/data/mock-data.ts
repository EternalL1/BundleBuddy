export type ServiceId = 'spotify' | 'youtube' | 'apple' | 'canva';
export type LaunchMode = 'active' | 'scratch';
export type PricingMode = 'official' | 'custom';
export type JoinMode = 'instant' | 'approval';
export type MemberStatus =
  | 'host'
  | 'paid'
  | 'reserved'
  | 'grace'
  | 'dropped'
  | 'receipt_uploaded'
  | 'pending_invite';

export type SwapState =
  | 'healthy'
  | 'grace'
  | 'flash_claim'
  | 'awaiting_host_confirm'
  | 'awaiting_invite'
  | 'awaiting_member_confirm'
  | 'swapped';

export interface ServicePlan {
  id: ServiceId;
  name: string;
  shortName: string;
  officialPlanPrice: number;
  soloPrice: number;
  slots: number;
  officialSplit: number;
  poolWaiting: number;
  tintBg: string;
  tintFg: string;
  iconName: 'musical-notes' | 'play-circle' | 'layers' | 'grid';
  cooldownNote: string;
}

export interface LobbyMember {
  id: string;
  name: string;
  initials: string;
  role: 'Host' | 'Member';
  status: MemberStatus;
  streak: string;
}

export interface Lobby {
  id: string;
  serviceId: ServiceId;
  hostName: string;
  hostInitials: string;
  hostRating: string;
  hostCycles: number;
  hostPayoutMethod: string;
  launchMode: LaunchMode;
  pricingMode: PricingMode;
  pricePerSlot: number;
  renewalDay: string;
  joinMode: JoinMode;
  floatingPoolEnabled: boolean;
  slotsTotal: number;
  isUserHosted: boolean;
  status: 'open' | 'full' | 'launch_lock';
  swapState: SwapState;
  receiptRef: string | null;
  defaulterRemoved: boolean;
  inviteSent: boolean;
  members: LobbyMember[];
}

export interface StandbyEntry {
  serviceId: ServiceId;
  maxPrice: number;
  priorityPass: boolean;
  position: number;
  paused: boolean;
  expiryDays: number;
}

export interface FlashClaimAlert {
  lobbyId: string;
  serviceId: ServiceId;
  hostName: string;
  hostRating: string;
  amount: number;
  secondsLeft: number;
  status: 'heads_up' | 'active' | 'claimed' | 'cascaded';
}

export const PH_SERVICES: Record<ServiceId, ServicePlan> = {
  spotify: {
    id: 'spotify',
    name: 'Spotify Family',
    shortName: 'Spotify',
    officialPlanPrice: 239,
    soloPrice: 149,
    slots: 6,
    officialSplit: 40,
    poolWaiting: 14,
    tintBg: '#EBF2E4',
    tintFg: '#5A6A42',
    iconName: 'musical-notes',
    cooldownNote: '12-month family switch cooldown',
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube Family',
    shortName: 'YouTube',
    officialPlanPrice: 379,
    soloPrice: 189,
    slots: 6,
    officialSplit: 63,
    poolWaiting: 9,
    tintBg: '#FAEDE9',
    tintFg: '#BD4B32',
    iconName: 'play-circle',
    cooldownNote: '12-month Google Family cooldown',
  },
  apple: {
    id: 'apple',
    name: 'Apple One Premier',
    shortName: 'Apple One',
    officialPlanPrice: 895,
    soloPrice: 369,
    slots: 6,
    officialSplit: 149,
    poolWaiting: 5,
    tintBg: '#EEEEE7',
    tintFg: '#131212',
    iconName: 'layers',
    cooldownNote: '2 switches per year',
  },
  canva: {
    id: 'canva',
    name: 'Canva Teams PH',
    shortName: 'Canva',
    officialPlanPrice: 1200,
    soloPrice: 300,
    slots: 5,
    officialSplit: 240,
    poolWaiting: 6,
    tintBg: '#FEF3D6',
    tintFg: '#9A6700',
    iconName: 'grid',
    cooldownNote: 'No switch cooldown',
  },
};

export const INITIAL_USER = {
  name: 'Alex Cruz',
  firstName: 'Alex',
  initials: 'AC',
  email: 'alex.cruz@gmail.com',
  phone: '+63 917 842 1190',
  gcashHandle: 'GCash · 0917-842-1190 (Alex C.)',
  streakCount: 9,
  streakLabel: '9/9 Paid On Time',
  monthlySavings: 412,
};

export function createInitialLobbies(): Lobby[] {
  return [
    {
      id: 'lob-spotify-1',
      serviceId: 'spotify',
      hostName: 'Bea Santos',
      hostInitials: 'BS',
      hostRating: '4.9',
      hostCycles: 18,
      hostPayoutMethod: 'GCash · 0917-554-8821 (B. Santos)',
      launchMode: 'active',
      pricingMode: 'custom',
      pricePerSlot: 45,
      renewalDay: '15 Dec',
      joinMode: 'instant',
      floatingPoolEnabled: true,
      slotsTotal: 6,
      isUserHosted: true,
      status: 'full',
      swapState: 'flash_claim',
      receiptRef: null,
      defaulterRemoved: false,
      inviteSent: false,
      members: [
        { id: 'm1', name: 'Bea Santos', initials: 'BS', role: 'Host', status: 'host', streak: '18/18' },
        { id: 'm2', name: 'Carla M.', initials: 'CM', role: 'Member', status: 'paid', streak: '14/14' },
        { id: 'm3', name: 'Paolo D.', initials: 'PD', role: 'Member', status: 'paid', streak: '11/11' },
        { id: 'm4', name: 'Kim V.', initials: 'KV', role: 'Member', status: 'paid', streak: '9/9' },
        { id: 'm5', name: 'Jules T.', initials: 'JT', role: 'Member', status: 'paid', streak: '6/6' },
        { id: 'm6', name: 'Marco R.', initials: 'MR', role: 'Member', status: 'dropped', streak: '3/4' },
      ],
    },
    {
      id: 'lob-youtube-1',
      serviceId: 'youtube',
      hostName: 'Miguel Tan',
      hostInitials: 'MT',
      hostRating: '4.8',
      hostCycles: 12,
      hostPayoutMethod: 'Maya · 0918-221-9044 (M. Tan)',
      launchMode: 'scratch',
      pricingMode: 'official',
      pricePerSlot: 63,
      renewalDay: 'Starts when full',
      joinMode: 'instant',
      floatingPoolEnabled: true,
      slotsTotal: 6,
      isUserHosted: false,
      status: 'open',
      swapState: 'healthy',
      receiptRef: null,
      defaulterRemoved: false,
      inviteSent: false,
      members: [
        { id: 'y1', name: 'Miguel Tan', initials: 'MT', role: 'Host', status: 'host', streak: '12/12' },
        { id: 'y2', name: 'Hannah L.', initials: 'HL', role: 'Member', status: 'reserved', streak: '7/7' },
        { id: 'y3', name: 'Kenji P.', initials: 'KP', role: 'Member', status: 'reserved', streak: '5/5' },
        { id: 'y4', name: 'Tricia G.', initials: 'TG', role: 'Member', status: 'reserved', streak: '10/10' },
        { id: 'y5', name: 'Rico B.', initials: 'RB', role: 'Member', status: 'reserved', streak: '4/4' },
      ],
    },
    {
      id: 'lob-apple-1',
      serviceId: 'apple',
      hostName: 'Denise Lim',
      hostInitials: 'DL',
      hostRating: '5.0',
      hostCycles: 9,
      hostPayoutMethod: 'QR Ph / BPI · D. Lim',
      launchMode: 'active',
      pricingMode: 'official',
      pricePerSlot: 149,
      renewalDay: '1 Jan',
      joinMode: 'approval',
      floatingPoolEnabled: true,
      slotsTotal: 6,
      isUserHosted: false,
      status: 'open',
      swapState: 'healthy',
      receiptRef: null,
      defaulterRemoved: false,
      inviteSent: false,
      members: [
        { id: 'a1', name: 'Denise Lim', initials: 'DL', role: 'Host', status: 'host', streak: '9/9' },
        { id: 'a2', name: 'Vince O.', initials: 'VO', role: 'Member', status: 'paid', streak: '9/9' },
        { id: 'a3', name: 'Lara C.', initials: 'LC', role: 'Member', status: 'paid', streak: '8/8' },
        { id: 'a4', name: 'Sam E.', initials: 'SE', role: 'Member', status: 'paid', streak: '6/6' },
      ],
    },
    {
      id: 'lob-canva-1',
      serviceId: 'canva',
      hostName: 'Carla Mendoza',
      hostInitials: 'CM',
      hostRating: '4.9',
      hostCycles: 14,
      hostPayoutMethod: 'GCash · 0917-908-3312 (C. Mendoza)',
      launchMode: 'active',
      pricingMode: 'official',
      pricePerSlot: 240,
      renewalDay: '28 Dec',
      joinMode: 'instant',
      floatingPoolEnabled: true,
      slotsTotal: 5,
      isUserHosted: false,
      status: 'open',
      swapState: 'healthy',
      receiptRef: null,
      defaulterRemoved: false,
      inviteSent: false,
      members: [
        { id: 'c1', name: 'Carla Mendoza', initials: 'CM', role: 'Host', status: 'host', streak: '14/14' },
        { id: 'c2', name: 'Nico S.', initials: 'NS', role: 'Member', status: 'paid', streak: '9/9' },
        { id: 'c3', name: 'Mika R.', initials: 'MR', role: 'Member', status: 'paid', streak: '7/7' },
      ],
    },
  ];
}

export function createInitialFlashClaim(): FlashClaimAlert {
  return {
    lobbyId: 'lob-spotify-1',
    serviceId: 'spotify',
    hostName: 'Bea Santos',
    hostRating: '4.9',
    amount: 45,
    secondsLeft: 14 * 60 + 58,
    status: 'active',
  };
}
