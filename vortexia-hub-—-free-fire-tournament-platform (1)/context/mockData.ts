import { User, Match, Voucher, SystemLog, CoinHistory, MatchType, MatchStatus, Notification, WithdrawalRequest, Squad, Group, SquadMessage } from '../types';
import { ADMIN_EMAIL, MATCH_DETAILS } from '../constants';

function getNextGiveawayTime(): number {
    const now = new Date();
    const day = now.getDay(); // Sunday = 0, Saturday = 6
    let daysUntilNextGiveaway = 0;
    if (day < 6) { // Before Saturday
        daysUntilNextGiveaway = 6 - day;
    } else { // It's Saturday or Sunday, so next week's Saturday
        daysUntilNextGiveaway = 7 - day + 6;
    }
    const nextGiveawayDate = new Date(now);
    nextGiveawayDate.setDate(now.getDate() + daysUntilNextGiveaway);
    nextGiveawayDate.setHours(18, 0, 0, 0); // Set to 6 PM
    return nextGiveawayDate.getTime();
}

const generateDailyMatches = (): Match[] => {
    const matches: Match[] = [];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const createMatch = (type: MatchType, time: Date): Match => {
        const details = MATCH_DETAILS[type];
        let costPerSlot = details.cost;
        if (type === MatchType.CS_SQUAD) costPerSlot = details.cost / 4;
        if (type === MatchType.CS_DUO) costPerSlot = details.cost / 2;
        
        let description = `A classic ${details.title} match. Entry is ${costPerSlot} coins.`;
        if (type === MatchType.BR_PERKILL) description = "Hunt or be hunted. Earn coins for every kill you secure.";
        if (type === MatchType.BR_SURVIVAL) description = "The ultimate test of survival. Outlast the competition to win big.";
        if (type === MatchType.ONE_V_ONE) description = "Settle the score. A true test of individual skill and strategy.";
        
        return {
            matchId: `${type.toLowerCase()}-${time.getTime()}`,
            type: type,
            title: details.title,
            description,
            slots: details.slots,
            costPerSlot,
            prize: details.prize,
            scheduledAt: time.getTime(),
            status: MatchStatus.OPEN,
            players: [],
            waitlist: [],
            playersCount: 0,
            autoCancelled: false,
        };
    };

    // Operating hours: 10 AM to 11 PM (23:00 is exclusive)
    for (let hour = 10; hour < 23; hour++) {
        // BR Survival: Every hour at :00
        const survivalTime = new Date(today);
        survivalTime.setHours(hour, 0, 0, 0);
        if (survivalTime.getTime() > now.getTime()) {
            matches.push(createMatch(MatchType.BR_SURVIVAL, survivalTime));
        }

        // BR Per-Kill: Every TWO hours at :30 on even hours
        if (hour % 2 === 0) {
            const perKillTime = new Date(today);
            perKillTime.setHours(hour, 30, 0, 0);
            if (perKillTime.getTime() > now.getTime()) {
                matches.push(createMatch(MatchType.BR_PERKILL, perKillTime));
            }
        }
        
        // 1v1 Matches: Every 30 mins
        for (const min of [0, 30]) {
             const oneVoneTime = new Date(today);
             oneVoneTime.setHours(hour, min, 0, 0);
             if (oneVoneTime.getTime() > now.getTime()) {
                matches.push(createMatch(MatchType.ONE_V_ONE, oneVoneTime));
             }
        }
        
        // CS Duo & Squad
        const csDuoTime = new Date(today);
        csDuoTime.setHours(hour, 15, 0, 0);
        if (csDuoTime.getTime() > now.getTime()) {
            matches.push(createMatch(MatchType.CS_DUO, csDuoTime));
        }

        const csSquadTime = new Date(today);
        csSquadTime.setHours(hour, 45, 0, 0);
         if (csSquadTime.getTime() > now.getTime()) {
            matches.push(createMatch(MatchType.CS_SQUAD, csSquadTime));
        }
    }

    // Add a tournament for tomorrow
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    tomorrow.setHours(18, 0, 0, 0); // 6 PM tomorrow
    const tournamentMatch = createMatch(MatchType.TOURNAMENT, tomorrow);
    tournamentMatch.description = "Season 1 of the grand championship. Prove your team is the best!";
    matches.push(tournamentMatch);

    // Add the giveaway match
    const giveawayMatch = createMatch(MatchType.GIVEAWAY, new Date(getNextGiveawayTime()));
    giveawayMatch.description = "Our weekly free-to-enter event with a chance to win a Membership!";
    giveawayMatch.players = ['user-02', 'user-03']; // Pre-populate for demo
    giveawayMatch.playersCount = 2;
    giveawayMatch.waitlist = [];
    matches.push(giveawayMatch);

    return matches.sort((a, b) => a.scheduledAt - b.scheduledAt);
};

export const mockInitialData = () => {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    const oneDay = 24 * oneHour;

    const initialSquads: Squad[] = [
        {
            squadId: 'squad-1',
            name: 'Vortex Legends',
            squadCode: 'VLGD',
            leaderUid: 'user-02',
            memberUids: ['user-02', 'user-03'],
        },
        {
            squadId: 'squad-2',
            name: 'Nightmare Raiders',
            squadCode: 'NRDR',
            leaderUid: 'user-04',
            memberUids: ['user-04', 'user-05'],
        }
    ];

    const initialGroups: Group[] = [
        {
            groupId: 'group-1',
            name: 'Vortexia Elite',
            description: 'A public group for top players to discuss strategy and find high-tier teammates.',
            ownerUid: 'admin-01',
            memberUids: ['admin-01', 'user-02'],
            isPublic: true,
            createdAt: now - (5 * oneDay),
            avatarUrl: `https://ui-avatars.com/api/?name=Vortexia+Elite&background=1E2034&color=00F5D4`,
        },
        {
            groupId: 'group-2',
            name: 'Weekend Warriors',
            description: 'Private group for casual weekend matches and friendly chats.',
            ownerUid: 'user-03',
            memberUids: ['user-03'],
            isPublic: false,
            joinCode: 'WEEKEND',
            createdAt: now - (2 * oneDay),
            avatarUrl: `https://ui-avatars.com/api/?name=Weekend+Warriors&background=9B5DE5&color=fff`,
        }
    ];

    const initialUsers: User[] = [
        {
            uid: 'admin-01',
            email: ADMIN_EMAIL,
            username: 'VortexiaAdmin',
            inGameName: 'VRTX_Admin',
            inGameUID: '1000000001',
            phoneNumber: '+923000000000',
            coins: 99999,
            isAdmin: true,
            history: ['System initialized'],
            createdAt: now - (10 * oneDay),
            lastSeen: now,
            referralCode: 'VRTXADMIN',
            avatarUrl: `https://ui-avatars.com/api/?name=Vortexia+Admin&background=FF4A57&color=fff`,
            groupIds: ['group-1'],
            friendUids: [],
            matchReminders: {},
        },
        {
            uid: 'user-02',
            email: 'player1@email.com',
            username: 'ProPlayer',
            inGameName: 'Pro_Killer',
            inGameUID: '2000000002',
            phoneNumber: '+923111111111',
            coins: 500,
            isAdmin: false,
            history: ['Joined BR Survival'],
            createdAt: now - (5 * oneDay),
            lastSeen: now - oneHour,
            referralCode: 'PROPLAYER123',
            avatarUrl: `https://ui-avatars.com/api/?name=Pro+Player&background=00F5D4&color=000`,
            squadId: 'squad-1',
            groupIds: ['group-1'],
            friendUids: ['user-03', 'user-04'],
            matchReminders: {},
        },
        {
            uid: 'user-03',
            email: 'player2@email.com',
            username: 'SniperQueen',
            inGameName: 'Sniper_Q',
            inGameUID: '3000000003',
            phoneNumber: '+923222222222',
            coins: 150,
            isAdmin: false,
            history: [],
            createdAt: now - (2 * oneDay),
            lastSeen: now - (2 * oneHour),
            referralCode: 'SNIPERQ456',
            avatarUrl: `https://ui-avatars.com/api/?name=Sniper+Queen&background=9B5DE5&color=fff`,
            squadId: 'squad-1',
            groupIds: ['group-2'],
            friendUids: ['user-02'],
            matchReminders: {},
        },
        {
            uid: 'user-04',
            email: 'player3@email.com',
            username: 'Shadow',
            inGameName: 'Shadow_YT',
            inGameUID: '4000000004',
            phoneNumber: '+923333333333',
            coins: 200,
            isAdmin: false,
            history: [],
            createdAt: now - (3 * oneDay),
            lastSeen: now - (3 * oneHour),
            referralCode: 'SHADOW456',
            avatarUrl: `https://ui-avatars.com/api/?name=Shadow&background=111&color=fff`,
            squadId: 'squad-2',
            friendUids: ['user-02'],
            matchReminders: {},
        },
        {
            uid: 'user-05',
            email: 'player4@email.com',
            username: 'Blaze',
            inGameName: 'BlazeRunner',
            inGameUID: '5000000005',
            phoneNumber: '+923444444444',
            coins: 300,
            isAdmin: false,
            history: [],
            createdAt: now - (4 * oneDay),
            lastSeen: now - (4 * oneHour),
            referralCode: 'BLAZE789',
            avatarUrl: `https://ui-avatars.com/api/?name=Blaze&background=FFA500&color=000`,
            squadId: 'squad-2',
            friendUids: [],
            matchReminders: {},
        }
    ];

    const initialMatches: Match[] = [
        ...generateDailyMatches(),
        // Completed match for Vortex Legends
        {
          matchId: 'csd-completed-1',
          type: MatchType.CS_DUO,
          title: 'Evening Duo Clash',
          description: 'A completed duo match.',
          slots: 2,
          costPerSlot: 200,
          prize: 'Winner: 300',
          scheduledAt: now - oneDay,
          status: MatchStatus.COMPLETED,
          players: ['user-02', 'user-03'],
          waitlist: [],
          playersCount: 2,
          results: [
            { uid: 'user-02', rank: 1, kills: 0, payout: 150 },
            { uid: 'user-03', rank: 1, kills: 0, payout: 150 },
          ],
          ownerShare: 100,
          autoCancelled: false,
        },
        // Completed match for Nightmare Raiders
        {
            matchId: 'brs-completed-1',
            type: MatchType.BR_SURVIVAL,
            title: 'Dawn Survival',
            description: 'A completed BR match.',
            slots: 48,
            costPerSlot: 50,
            prize: 'Dynamic Pool',
            scheduledAt: now - (2 * oneDay),
            status: MatchStatus.COMPLETED,
            players: ['user-04', 'user-05'],
            waitlist: [],
            playersCount: 2,
            results: [
              { uid: 'user-04', rank: 1, kills: 0, payout: 450 },
              { uid: 'user-05', rank: 10, kills: 0, payout: 50 },
            ],
            ownerShare: 100,
            autoCancelled: false,
          },
    ];

    const initialVouchers: Voucher[] = [
        {
            code: 'WELCOME50',
            coins: 50,
            createdBy: 'admin-01',
            redeemedBy: 'user-02',
            createdAt: now - (3 * oneDay),
            redeemedAt: now - (2 * oneDay)
        },
        {
            code: 'NEWBIE100',
            coins: 100,
            createdBy: 'admin-01',
            redeemedBy: null,
            createdAt: now - (1 * oneDay),
            redeemedAt: null
        }
    ];

    const initialLogs: SystemLog[] = [
        { logId: 'log-1', timestamp: now - 1000, message: 'System startup successful.', level: 'info' },
        { logId: 'log-2', timestamp: now - 500, message: 'Voucher WELCOME50 redeemed by ProPlayer.', level: 'info' },
    ];
    
    const initialCoinHistory: CoinHistory[] = [
        { entryId: 'ch-1', uid: 'user-02', amount: 50, type: 'voucher_redeem', timestamp: now - (2 * oneDay) },
        { entryId: 'ch-2', uid: 'user-02', amount: -50, type: 'entry_fee', matchId: 'brs-1', timestamp: now - (1 * oneHour) },
        { entryId: 'ch-3', uid: 'user-02', amount: 150, type: 'payout', matchId: 'csd-completed-1', timestamp: now - oneDay },
        { entryId: 'ch-4', uid: 'user-03', amount: 150, type: 'payout', matchId: 'csd-completed-1', timestamp: now - oneDay },
        { entryId: 'ch-5', uid: 'user-04', amount: 450, type: 'payout', matchId: 'brs-completed-1', timestamp: now - (2 * oneDay) },
        { entryId: 'ch-6', uid: 'user-05', amount: 50, type: 'payout', matchId: 'brs-completed-1', timestamp: now - (2 * oneDay) },
    ];

    const initialSquadMessages: SquadMessage[] = [
        { messageId: 'msg-1', squadId: 'squad-1', senderUid: 'user-02', senderUsername: 'ProPlayer', text: "Hey team, ready for the tournament tomorrow?", timestamp: now - (oneDay / 2) },
        { messageId: 'msg-2', squadId: 'squad-1', senderUid: 'user-03', senderUsername: 'SniperQueen', text: "Yeah! I've been practicing my headshots.", timestamp: now - (oneDay / 2) + 60000 },
        { messageId: 'msg-3', squadId: 'squad-1', senderUid: 'user-02', senderUsername: 'ProPlayer', text: "Awesome. Let's do a practice match tonight around 9 PM.", timestamp: now - (oneDay / 2) + 120000 }
    ];

    const initialUsedPhones: Record<string, string> = {
        '+923000000000': 'admin-01',
        '+923111111111': 'user-02',
        '+923222222222': 'user-03',
        '+923333333333': 'user-04',
        '+923444444444': 'user-05',
    };

    const initialNotifications: Notification[] = [
        {
            id: 'noti-1',
            type: 'info',
            message: 'Welcome to the new season! Check out the updated tournament schedule.'
        }
    ];
    
    const initialWithdrawalRequests: WithdrawalRequest[] = [
        {
            requestId: 'wr-1',
            uid: 'user-02',
            username: 'ProPlayer',
            method: 'Easypaisa',
            accountName: 'Pro Player Gaming',
            accountNumber: '03111111111',
            amount: 200,
            status: 'pending',
            requestedAt: now - oneHour * 2,
        },
        {
            requestId: 'wr-2',
            uid: 'user-03',
            username: 'SniperQueen',
            method: 'Jazzcash',
            accountName: 'Queen Sniper',
            accountNumber: '03222222222',
            amount: 100,
            status: 'pending',
            requestedAt: now - oneHour * 5,
        }
    ];


    return { initialUsers, initialMatches, initialVouchers, initialLogs, initialUsedPhones, initialCoinHistory, initialNotifications, initialWithdrawalRequests, initialSquads, initialGroups, initialSquadMessages };
};