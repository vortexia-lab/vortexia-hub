export interface User {
  uid: string;
  email: string;
  username: string;
  inGameName: string;
  inGameUID: string;
  phoneNumber: string; // +92 format
  coins: number;
  isAdmin: boolean;
  history: string[]; // For simplicity, storing log strings
  createdAt: number;
  lastSeen: number;
  referralCode: string;
  referredBy?: string;
  avatarUrl?: string;
  squadId?: string;
  groupIds?: string[];
  friendUids?: string[];
  matchReminders?: { [matchId: string]: boolean };
}

export interface Squad {
  squadId: string;
  name: string;
  squadCode: string;
  leaderUid: string;
  memberUids: string[]; // Includes leader
}

export interface SquadMessage {
  messageId: string;
  squadId: string;
  senderUid: string;
  senderUsername: string;
  text: string;
  timestamp: number;
}

export interface Group {
  groupId: string;
  name: string;
  description: string;
  ownerUid: string;
  memberUids: string[];
  isPublic: boolean;
  joinCode?: string; // For private groups
  createdAt: number;
  avatarUrl?: string; // Group avatar
}

export enum MatchType {
  BR_SURVIVAL = "BR_SURVIVAL",
  BR_PERKILL = "BR_PERKILL",
  CS_DUO = "CS_DUO",
  CS_SQUAD = "CS_SQUAD",
  ONE_V_ONE = "1V1",
  GIVEAWAY = "GIVEAWAY",
  TOURNAMENT = "TOURNAMENT"
}

export enum MatchStatus {
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled"
}

export interface Match {
  matchId: string;
  type: MatchType;
  title: string;
  description: string;
  slots: number;
  costPerSlot: number;
  prize: string;
  scheduledAt: number;
  status: MatchStatus;
  players: string[]; // array of user uids
  waitlist: string[]; // array of user uids
  playersCount: number;
  results?: { uid: string, rank: number, kills: number, payout: number }[];
  ownerShare?: number;
  autoCancelled: boolean;
  roomId?: string;
  roomPassword?: string;
}

export interface CoinHistory {
  entryId: string;
  uid: string;
  amount: number;
  type: "entry_fee" | "payout" | "manual_add" | "manual_deduct" | "voucher_redeem" | "refund" | "referral_bonus" | "withdrawal";
  matchId?: string;
  timestamp: number;
  byAdmin?: string; // admin uid
  reason?: string;
}

export interface Voucher {
  code: string;
  coins: number;
  createdBy: string; // admin uid
  redeemedBy: string | null;
  createdAt: number;
  redeemedAt: number | null;
}

// FIX: Exported LogLevel type to be used in AdminPage.tsx.
export type LogLevel = 'info' | 'warning' | 'error';

export interface SystemLog {
  logId: string;
  timestamp: number;
  message: string;
  level: LogLevel;
  meta?: Record<string, any>;
}

export type NotificationType = 'info' | 'warning' | 'error' | 'reminder';

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  recipientUid?: string; // For user-specific notifications
}

export interface WithdrawalRequest {
  requestId: string;
  uid: string;
  username: string; // For easy display in admin panel
  method: 'Easypaisa' | 'Jazzcash';
  accountName: string;
  accountNumber: string;
  amount: number;
  status: 'pending' | 'approved' | 'declined';
  requestedAt: number;
  processedAt?: number;
  processedBy?: string; // admin uid
  declineReason?: string;
}