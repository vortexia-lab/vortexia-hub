import { MatchType } from './types';

export const ADMIN_EMAIL = "ahsanandnayyer@vortexia.hub";
export const ADMIN_PASSWORD = "ahsan12345ahsan";

// This is a placeholder for Firebase Cloud Messaging VAPID key as requested.
// In a real app, this would be used to set up push notifications.
export const VAPID_KEY = "<BAK6npULjami8gGQKzJ2fBVBOlsaSTxz8-LLYolfxDufml-g5lQ7L70GKM6jMHCpt4cY7ElmmbVRWcrlDmpeg4Y>";

// Placeholder for Firebase config. In a real Firebase project, these would be filled.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDv9Bo7wb18kX1XDcNWoqHBNbk_dabNKY",
  authDomain: "vortexia-hub.firebaseapp.com",
  projectId: "vortexia-hub",
  storageBucket: "vortexia-hub.firebasestorage.app" ,
  messagingSenderId:  "35811834133",
  appId: "1:35811834133:web: Bd2fdda19cfefb27d1111c",
  measurementId: "G-W5FRYWDNHR"
};

export const MATCH_DETAILS = {
  [MatchType.CS_DUO]: { title: "CS Duo", slots: 2, cost: 400, prize: "Winner: 300, Loser: 60" },
  [MatchType.CS_SQUAD]: { title: "CS Squad", slots: 4, cost: 800, prize: "Winner: 600, Loser: 120" },
  [MatchType.ONE_V_ONE]: { title: "1v1 Duel", slots: 2, cost: 100, prize: "Winner: 150, Loser: 30" },
  [MatchType.BR_SURVIVAL]: { title: "BR Survival", slots: 48, cost: 50, prize: "Dynamic Pool" },
  [MatchType.BR_PERKILL]: { title: "BR Per-Kill", slots: 48, cost: 50, prize: "30/Kill + Bonuses" },
  [MatchType.GIVEAWAY]: { title: "Weekly Giveaway", slots: 48, cost: 0, prize: "Weekly Membership" },
  [MatchType.TOURNAMENT]: { title: "Vortexia Champions Series", slots: 96, cost: 500, prize: "HUGE Pool + Title" },
};

export const BR_SURVIVAL_FIXED_PAYOUTS = [
  450, 350, 250, 150, 100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 10
]; // Ranks 1-15

export const BR_PER_KILL_REWARD = 30;
export const BR_PER_KILL_BONUSES = {
    1: 30, // 1st place
    2: 20, // 2nd place
};

export const OWNER_SHARE_PERCENTAGE = 0.20; // 20% platform share for most matches

export const ADMIN_WHATSAPP_NUMBER = "+923045692034";
export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@vortexialive";

export const MATCH_RULES = {
  [MatchType.BR_SURVIVAL]: {
    title: "BR Survival Rules",
    rules: [
      "Objective: Be the last player/team standing.",
      "Scoring: Payouts are based on your final rank.",
      "Payouts: Top 15 players receive a fixed coin prize based on their rank.",
      "Fair Play: Teaming with opponents is strictly forbidden and will result in a ban.",
      "Disconnects: No refunds for disconnections. Players can try to reconnect."
    ]
  },
  [MatchType.BR_PERKILL]: {
      title: "BR Per-Kill Rules",
      rules: [
          "Objective: Maximize your kills.",
          "Scoring: Earn a fixed amount of coins for every kill you secure.",
          "Bonuses: Top 2 ranked players receive a bonus payout in addition to their kill rewards.",
          "Fair Play: Kill-stealing is part of the game. Teaming is forbidden.",
          "Payouts: Payouts are calculated based on total kills plus any rank bonuses, scaled against the prize pool."
      ]
  },
  [MatchType.CS_SQUAD]: {
      title: "Clash Squad - Squad Rules",
      rules: [
          "Format: 4v4 team deathmatch.",
          "Objective: Win the required number of rounds to win the match.",
          "Prizing: The entire winning team splits the prize pool evenly.",
          "Substitutes: No substitutes are allowed once the match has started.",
          "Disputes: Provide screenshots or video evidence for any disputes to be reviewed by an admin."
      ]
  },
  [MatchType.CS_DUO]: {
      title: "Clash Squad - Duo Rules",
      rules: [
          "Format: 2v2 team deathmatch.",
          "Objective: Win the required number of rounds to win the match.",
          "Prizing: The winning duo splits the prize pool evenly.",
          "Fair Play: Both players must be from the registered team.",
          "Disputes: Provide screenshots or video evidence for any disputes."
      ]
  },
  [MatchType.ONE_V_ONE]: {
      title: "1v1 Duel Rules",
      rules: [
          "Format: 1v1 showdown.",
          "Objective: Defeat your opponent in a best-of-X rounds match.",
          "Prizing: Winner receives 150 coins, loser receives 30 coins as a consolation prize.",
          "No-shows: If a player does not show up within 5 minutes of the scheduled time, they forfeit the match.",
          "Weapon Restrictions: Follow any weapon restrictions mentioned in the room description."
      ]
  },
  [MatchType.TOURNAMENT]: {
      title: "Tournament Rules",
      rules: [
          "General: All standard match rules for the given format (BR/CS) apply.",
          "Schedule: Players must be available for all scheduled match times. Delays are not permitted.",
          "Prizing: Prize pool distribution will be detailed on the tournament's main page.",
          "Conduct: Professional conduct is expected. Toxicity or cheating will result in immediate disqualification without a refund."
      ]
  },
  [MatchType.GIVEAWAY]: {
      title: "Giveaway Rules",
      rules: [
          "Entry: Entry is free for all registered users.",
          "Objective: Participate in the custom room match streamed live on our YouTube channel.",
          "Winner: The winner is determined based on the specific giveaway's objective (e.g., Booyah, most kills).",
          "Prize: The prize is typically a weekly membership or a large coin prize, as specified on the giveaway page."
      ]
  }
};