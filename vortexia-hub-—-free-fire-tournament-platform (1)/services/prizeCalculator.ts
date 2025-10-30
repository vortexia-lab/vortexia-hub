import { BR_SURVIVAL_FIXED_PAYOUTS, OWNER_SHARE_PERCENTAGE, BR_PER_KILL_REWARD, BR_PER_KILL_BONUSES } from '../constants';
import { User, Match, MatchType } from '../types';

export interface Payout {
  uid: string;
  payout: number;
}

export interface PayoutResult {
  payouts: Payout[];
  ownerShare: number;
  log: string;
}

export interface PlayerResult {
    uid: string;
    rank: number;
    kills: number;
}

/**
 * Calculates payouts for BR Survival matches based on fixed prize tiers.
 * @param totalCollected - Total coins from entry fees.
 * @param rankedPlayers - Array of player UIDs, sorted by rank.
 * @returns A PayoutResult object.
 */
export const calculateBRSurvivalPayouts = (totalCollected: number, rankedPlayers: string[]): PayoutResult => {
  if (rankedPlayers.length === 0) {
    return { payouts: [], ownerShare: totalCollected, log: "No participants." };
  }

  const ownerShare = Math.floor(totalCollected * OWNER_SHARE_PERCENTAGE);
  const distributable = totalCollected - ownerShare;
  let log = `Total Collected: ${totalCollected}, Owner Share: ${ownerShare}, Distributable: ${distributable}\n`;

  const calculatedPayouts: { uid: string, payout: number }[] = [];
  let totalPayout = 0;

  // Calculate raw payouts based on fixed amounts
  rankedPlayers.forEach((uid, index) => {
    const rank = index + 1;
    let payout = 0;
    if (rank <= 15) {
      payout = BR_SURVIVAL_FIXED_PAYOUTS[rank - 1] || 0;
    } else if (rank <= 20) {
      payout = 2; // Participation reward
    } else {
      payout = 1; // Participation reward
    }
    if (payout > 0) {
        calculatedPayouts.push({ uid, payout });
        totalPayout += payout;
    }
  });

  log += `Raw total payout calculated: ${totalPayout}\n`;

  // Scale down if total payouts exceed the distributable amount
  if (totalPayout > distributable) {
    log += `Scaling needed. Raw payout (${totalPayout}) > Distributable (${distributable})\n`;
    const scaleFactor = distributable / totalPayout;
    
    calculatedPayouts.forEach(p => {
      p.payout = Math.floor(p.payout * scaleFactor);
    });
  }

  return { payouts: calculatedPayouts, ownerShare, log };
};

/**
 * Calculates payouts for BR Per-Kill matches.
 * @param totalCollected - Total coins from entry fees.
 * @param playerResults - Array of player results with kills and ranks.
 * @returns A PayoutResult object.
 */
export const calculateBRPerKillPayouts = (totalCollected: number, playerResults: PlayerResult[]): PayoutResult => {
    if (playerResults.length === 0) {
        return { payouts: [], ownerShare: totalCollected, log: "No participants." };
    }
    
    const ownerShare = Math.floor(totalCollected * OWNER_SHARE_PERCENTAGE);
    const distributable = totalCollected - ownerShare;
    let log = `Total Collected: ${totalCollected}, Owner Share: ${ownerShare}, Distributable: ${distributable}\n`;

    const payoutsMap = new Map<string, number>();

    // Calculate payouts
    playerResults.forEach(({ uid, kills, rank }) => {
        let playerPayout = 0;
        playerPayout += kills * BR_PER_KILL_REWARD;
        playerPayout += BR_PER_KILL_BONUSES[rank as keyof typeof BR_PER_KILL_BONUSES] || 0;
        
        if (playerPayout > 0) {
            payoutsMap.set(uid, (payoutsMap.get(uid) || 0) + playerPayout);
        }
    });

    const totalPayout = Array.from(payoutsMap.values()).reduce((sum, p) => sum + p, 0);
    log += `Raw total payout (kills + bonus): ${totalPayout}\n`;

    const finalPayouts: Payout[] = [];

    // Scale if necessary
    if (totalPayout > distributable) {
        log += `Scaling needed. Raw payout (${totalPayout}) > Distributable (${distributable})\n`;
        const scaleFactor = distributable / totalPayout;
        payoutsMap.forEach((payout, uid) => {
            finalPayouts.push({ uid, payout: Math.floor(payout * scaleFactor) });
        });
    } else {
        payoutsMap.forEach((payout, uid) => {
            finalPayouts.push({ uid, payout });
        });
    }

    return { payouts: finalPayouts, ownerShare, log };
};

/**
 * Calculates payouts for Clash Squad matches with winner and loser prizes.
 * @param matchType - The type of the match (CS_DUO or CS_SQUAD).
 * @param winners - Array of winning player UIDs.
 * @param losers - Array of losing player UIDs.
 * @returns A PayoutResult object.
 */
export const calculateTeamMatchPayouts = (
  matchType: MatchType.CS_DUO | MatchType.CS_SQUAD,
  winners: string[],
  losers: string[]
): PayoutResult => {
    let winnerTotalPrize: number;
    let loserTotalPrize: number;
    let ownerShare: number;

    if (matchType === MatchType.CS_SQUAD) {
        winnerTotalPrize = 600;
        loserTotalPrize = 120;
        ownerShare = 80;
    } else { // CS_DUO
        winnerTotalPrize = 300;
        loserTotalPrize = 60;
        ownerShare = 40;
    }

    const winnerPayout = winners.length > 0 ? Math.floor(winnerTotalPrize / winners.length) : 0;
    const loserPayout = losers.length > 0 ? Math.floor(loserTotalPrize / losers.length) : 0;

    const winnerPayouts = winners.map(uid => ({ uid, payout: winnerPayout }));
    const loserPayouts = losers.map(uid => ({ uid, payout: loserPayout }));

    const log = `Team Match Payout: Winners (${winners.length}) get ${winnerPayout} each. Losers (${losers.length}) get ${loserPayout} each. Owner share: ${ownerShare}.`;

    return {
        payouts: [...winnerPayouts, ...loserPayouts],
        ownerShare,
        log
    };
};


/**
 * Calculates payouts for a 1v1 match.
 * @param winnerUid - UID of the winning player.
 * @param loserUid - UID of the losing player.
 * @returns A PayoutResult object.
 */
export const calculate1v1Payouts = (winnerUid: string, loserUid: string): PayoutResult => {
    const payouts = [
        { uid: winnerUid, payout: 150 },
        { uid: loserUid, payout: 30 }
    ];
    return {
        payouts,
        ownerShare: 20, // (2 * 100) - 180
        log: `1v1 payout: Winner gets 150, Loser gets 30.`,
    };
};