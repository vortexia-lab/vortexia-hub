import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Match, Voucher, CoinHistory, SystemLog, MatchType, Notification, MatchStatus, WithdrawalRequest, Squad, Group, SquadMessage } from '../types';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../constants';
import { generateVoucherCode, summarizeLogs } from '../services/geminiService';
import { mockInitialData } from './mockData';
import * as prizeCalculator from '../services/prizeCalculator';

// Toast types
type ToastMessage = {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
};

// Admin result types
export interface PlayerResultInput {
    uid: string;
    rank: number;
    kills: number;
}

// Context state shape
interface AppContextType {
  // State
  currentUser: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  users: User[];
  matches: Match[];
  vouchers: Voucher[];
  coinHistory: CoinHistory[];
  logs: SystemLog[];
  squads: Squad[];
  groups: Group[];
  squadMessages: SquadMessage[];
  loading: boolean;
  toasts: ToastMessage[];
  notifications: Notification[];
  withdrawalRequests: WithdrawalRequest[];

  // Auth Actions
  login: (email: string, pass: string) => Promise<void>;
  register: (userData: Omit<User, 'uid' | 'coins' | 'isAdmin' | 'history' | 'createdAt' | 'lastSeen' | 'referralCode' | 'referredBy' | 'avatarUrl' | 'squadId' | 'groupIds' | 'friendUids' | 'matchReminders'>, referralCode?: string) => Promise<void>;
  logout: () => void;

  // User Actions
  joinMatch: (matchId: string) => Promise<void>;
  joinWaitlist: (matchId: string) => Promise<void>;
  redeemVoucher: (code: string) => Promise<void>;
  requestWithdrawal: (method: 'Easypaisa' | 'Jazzcash', accountName: string, accountNumber: string, amount: number) => Promise<void>;
  createSquad: (squadName: string) => Promise<void>;
  joinSquad: (squadCode: string) => Promise<void>;
  leaveSquad: () => Promise<void>;
  sendSquadMessage: (text: string) => Promise<void>;
  createGroup: (name: string, description: string, isPublic: boolean) => Promise<string | undefined>;
  joinGroup: (groupId: string, joinCode?: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  setMatchReminder: (matchId: string, enabled: boolean) => Promise<void>;
  addFriend: (identifier: string) => Promise<void>;
  removeFriend: (friendUid: string) => Promise<void>;


  // Admin Actions
  adminAddDeductCoins: (uid: string, amount: number, reason: string) => Promise<void>;
  adminCreateVoucher: (amount: number, theme: string) => Promise<void>;
  adminCreateMatch: (matchData: Omit<Match, 'matchId' | 'status' | 'players' | 'waitlist' | 'playersCount' | 'autoCancelled'>) => Promise<void>;
  adminSubmitMatchResults: (matchId: string, results: PlayerResultInput[], winners?: string[]) => Promise<void>;
  adminCancelMatch: (matchId: string, reason: string) => Promise<void>;
  adminSummarizeLogs: (logsToSummarize: SystemLog[]) => Promise<string>;
  adminApproveWithdrawal: (requestId: string) => Promise<void>;
  adminDeclineWithdrawal: (requestId: string, reason: string) => Promise<void>;
  adminSendRoomDetails: (matchId: string, roomId: string, roomPassword: string) => Promise<void>;

  // Toast Actions
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;

  // Notification Actions
  dismissNotification: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Mock Database State
  const [users, setUsers] = useState<User[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [coinHistory, setCoinHistory] = useState<CoinHistory[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [squads, setSquads] = useState<Squad[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [squadMessages, setSquadMessages] = useState<SquadMessage[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [usedPhoneNumbers, setUsedPhoneNumbers] = useState<Record<string, string>>({});
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);


  // UI State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initialize mock data on mount
  useEffect(() => {
    const { initialUsers, initialMatches, initialVouchers, initialLogs, initialUsedPhones, initialCoinHistory, initialNotifications, initialWithdrawalRequests, initialSquads, initialGroups, initialSquadMessages } = mockInitialData();
    setUsers(initialUsers);
    setMatches(initialMatches);
    setVouchers(initialVouchers);
    setLogs(initialLogs);
    setSquads(initialSquads);
    setGroups(initialGroups);
    setSquadMessages(initialSquadMessages);
    setUsedPhoneNumbers(initialUsedPhones);
    setCoinHistory(initialCoinHistory);
    setNotifications(initialNotifications);
    setWithdrawalRequests(initialWithdrawalRequests);

    // Simulate checking for a logged-in user in localStorage
    const storedUser = localStorage.getItem('vortexia-user');
    if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const fullUser = initialUsers.find(u => u.uid === parsedUser.uid);
        if(fullUser) setCurrentUser(fullUser);
    }
    setLoading(false);
  }, []);

  // Persist user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('vortexia-user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('vortexia-user');
    }
  }, [currentUser]);

  // Update currentUser when main users array changes
  useEffect(() => {
    if(currentUser){
        const updatedUser = users.find(u => u.uid === currentUser.uid);
        if(updatedUser) {
            setCurrentUser(updatedUser);
        }
    }
  }, [users, currentUser?.uid]);

  // Dynamic Notification Generation
  useEffect(() => {
    if (!currentUser) {
        setNotifications(prev => prev.filter(n => n.type !== 'reminder'));
        return;
    }

    const checkUpcomingMatches = () => {
        const upcomingReminders: Notification[] = [];
        const now = Date.now();
        const fifteenMinutes = 15 * 60 * 1000;

        matches.forEach(match => {
            // ONLY create reminder if user has explicitly set it
            if (currentUser.matchReminders?.[match.matchId] && match.players.includes(currentUser.uid) && match.status === MatchStatus.OPEN) {
                const timeUntilStart = match.scheduledAt - now;
                if (timeUntilStart > 0 && timeUntilStart <= fifteenMinutes) {
                    const minutesLeft = Math.round(timeUntilStart / (1000 * 60));
                    if (minutesLeft > 0) {
                        upcomingReminders.push({
                            id: `reminder-${match.matchId}`,
                            type: 'reminder',
                            message: `Reminder: Your "${match.title}" match starts in about ${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}!`,
                            recipientUid: currentUser.uid // Ensure notification is for current user only
                        });
                    }
                }
            }
        });

        setNotifications(prev => {
            // Remove old reminders for the current user only
            const otherUserReminders = prev.filter(n => n.type === 'reminder' && n.recipientUid !== currentUser.uid);
            const nonReminders = prev.filter(n => n.type !== 'reminder');
            return [...nonReminders, ...otherUserReminders, ...upcomingReminders];
        });
    };

    checkUpcomingMatches();
    const intervalId = setInterval(checkUpcomingMatches, 30 * 1000); // Check every 30 seconds

    return () => clearInterval(intervalId);
  }, [currentUser, matches]);


  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(t => t.filter(toast => toast.id !== id));
    }, 4000);
  }, []);

  const addLog = useCallback((message: string, level: 'info' | 'warning' | 'error' = 'info', meta: Record<string, any> = {}) => {
      const newLog: SystemLog = {
          logId: `log-${Date.now()}`,
          timestamp: Date.now(),
          message,
          level,
          meta
      };
      setLogs(prev => [newLog, ...prev]);
  }, []);

  const login = async (email: string, pass: string): Promise<void> => {
    const user = users.find(u => u.email === email);
    // In a real app, you'd compare a hashed password
    if ((email === ADMIN_EMAIL && pass === ADMIN_PASSWORD) || (user && pass === 'password123')) {
        const userToLogin = email === ADMIN_EMAIL ? users.find(u => u.isAdmin) : user;
        if (userToLogin) {
            setCurrentUser(userToLogin);
            addToast(`Welcome back, ${userToLogin.username}!`, 'success');
            return Promise.resolve();
        }
    }
    addToast('Invalid credentials.', 'error');
    return Promise.reject(new Error('Invalid credentials'));
  };

  const register = async (
    userData: Omit<User, 'uid' | 'coins' | 'isAdmin' | 'history' | 'createdAt' | 'lastSeen' | 'referralCode' | 'referredBy' | 'avatarUrl' | 'squadId' | 'groupIds' | 'friendUids' | 'matchReminders'>,
    referralCode?: string
  ): Promise<void> => {
    if (users.some(u => u.email === userData.email)) {
        addToast('Email already in use.', 'error');
        return Promise.reject(new Error('Email already in use.'));
    }
    if (users.some(u => u.username === userData.username)) {
        addToast('Username already taken.', 'error');
        return Promise.reject(new Error('Username already taken.'));
    }
    if (usedPhoneNumbers[userData.phoneNumber]) {
        addToast('Phone number already registered.', 'error');
        return Promise.reject(new Error('Phone number already registered.'));
    }
    const phoneRegex = /^\+92\d{10}$/;
    if (!phoneRegex.test(userData.phoneNumber)) {
        addToast('Invalid phone number. Must be in +92XXXXXXXXXX format.', 'error');
        return Promise.reject(new Error('Invalid phone number format.'));
    }

    let referrer: User | undefined;
    if (referralCode && referralCode.trim()) {
        referrer = users.find(u => u.referralCode.toUpperCase() === referralCode.trim().toUpperCase());
        if (!referrer) {
            addToast('Invalid referral code.', 'error');
            return Promise.reject(new Error('Invalid referral code.'));
        }
    }

    const uniquePart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newUser: User = {
        ...userData,
        uid: `user-${Date.now()}`,
        coins: 10 + (referrer ? 20 : 0), // Welcome bonus + referral bonus
        isAdmin: false,
        history: ['Account created.'],
        createdAt: Date.now(),
        lastSeen: Date.now(),
        referralCode: `${userData.username.toUpperCase().replace(/\s/g, '')}${uniquePart}`,
        referredBy: referrer?.uid,
        avatarUrl: `https://ui-avatars.com/api/?name=${userData.username.replace(/\s/g, '+')}&background=random`,
        groupIds: [],
        friendUids: [],
        matchReminders: {},
    };

    let newUsers = [...users, newUser];
    let newCoinHistory = [...coinHistory];

    if (referrer) {
        const referrerIndex = newUsers.findIndex(u => u.uid === referrer!.uid);
        if (referrerIndex !== -1) {
            const updatedReferrer = { ...newUsers[referrerIndex], coins: newUsers[referrerIndex].coins + 20 };
            newUsers[referrerIndex] = updatedReferrer;
            
            newCoinHistory.unshift({
                entryId: `ch-${Date.now()}-referrer`,
                uid: referrer.uid,
                amount: 20,
                type: 'referral_bonus',
                timestamp: Date.now(),
                reason: `Referred new user: ${newUser.username}`
            });
            newCoinHistory.unshift({
                entryId: `ch-${Date.now()}-referee`,
                uid: newUser.uid,
                amount: 20,
                type: 'referral_bonus',
                timestamp: Date.now(),
                reason: `Used code from: ${referrer.username}`
            });
            addLog(`Referral success: ${referrer.username} referred ${newUser.username}. Both received 20 coins.`);
        }
    }

    setUsers(newUsers);
    setCoinHistory(newCoinHistory);
    setUsedPhoneNumbers(prev => ({...prev, [newUser.phoneNumber]: newUser.uid}));
    addToast('Registration successful! Please log in.', 'success');
    addLog(`New user registered: ${newUser.username} (${newUser.email})`);
    return Promise.resolve();
  };

  const logout = () => {
    setCurrentUser(null);
    addToast('Logged out successfully.', 'info');
  };

  const joinMatch = async (matchId: string): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in"));

    const match = matches.find(m => m.matchId === matchId);
    if (!match) return Promise.reject(new Error("Match not found"));
    if (match.playersCount >= match.slots) return Promise.reject(new Error("Match is full"));
    if (match.players.includes(currentUser.uid)) return Promise.reject(new Error("Already joined"));
    if (currentUser.coins < match.costPerSlot) return Promise.reject(new Error("Insufficient coins"));

    // Squad logic for team matches
    if (match.type === MatchType.CS_SQUAD || match.type === MatchType.CS_DUO) {
        const squad = squads.find(s => s.squadId === currentUser.squadId);
        if (!squad) {
            return Promise.reject(new Error("You must be in a squad to join a team match."));
        }
        const requiredSize = match.type === MatchType.CS_SQUAD ? 4 : 2;
        if (squad.memberUids.length < requiredSize) {
            return Promise.reject(new Error(`Your squad needs at least ${requiredSize} members to join this match.`));
        }
    }


    // Transactional update
    const userIndex = users.findIndex(u => u.uid === currentUser.uid);
    const matchIndex = matches.findIndex(m => m.matchId === matchId);
    if(userIndex === -1 || matchIndex === -1) return Promise.reject(new Error("Data inconsistency"));

    // 1. Deduct coins from user
    const updatedUser = { ...users[userIndex], coins: users[userIndex].coins - match.costPerSlot };
    const newUsers = [...users];
    newUsers[userIndex] = updatedUser;
    
    // 2. Add user to match
    const updatedMatch = { ...matches[matchIndex], players: [...match.players, currentUser.uid], playersCount: match.playersCount + 1 };
    const newMatches = [...matches];
    newMatches[matchIndex] = updatedMatch;
    
    // 3. Create history record
    const historyEntry: CoinHistory = {
        entryId: `ch-${Date.now()}`,
        uid: currentUser.uid,
        amount: -match.costPerSlot,
        type: 'entry_fee',
        matchId,
        timestamp: Date.now()
    };
    
    setUsers(newUsers);
    setMatches(newMatches);
    setCoinHistory(prev => [historyEntry, ...prev]);

    addToast(`Successfully joined ${match.title}!`, 'success');
  };
  
  const joinWaitlist = async (matchId: string): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in"));

    const matchIndex = matches.findIndex(m => m.matchId === matchId);
    if (matchIndex === -1) return Promise.reject(new Error("Match not found"));
    
    const match = matches[matchIndex];
    if (match.playersCount < match.slots) return Promise.reject(new Error("Match is not full yet. You can join directly."));
    if (match.players.includes(currentUser.uid)) return Promise.reject(new Error("You are already in this match."));
    if (match.waitlist?.includes(currentUser.uid)) return Promise.reject(new Error("You are already on the waitlist."));

    const updatedMatch = {
        ...match,
        waitlist: [...(match.waitlist || []), currentUser.uid]
    };
    
    const newMatches = [...matches];
    newMatches[matchIndex] = updatedMatch;

    setMatches(newMatches);
    addLog(`User ${currentUser.username} joined waitlist for ${match.title}`);
    addToast(`Successfully joined the waitlist for ${match.title}!`, 'success');
  };

  const redeemVoucher = async (code: string): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in"));

    const voucher = vouchers.find(v => v.code.toUpperCase() === code.toUpperCase());
    if (!voucher) return Promise.reject(new Error("Invalid voucher code."));
    if (voucher.redeemedBy) return Promise.reject(new Error("Voucher already redeemed."));

    // Transactional update
    const userIndex = users.findIndex(u => u.uid === currentUser.uid);
    const voucherIndex = vouchers.findIndex(v => v.code === voucher.code);
     if(userIndex === -1 || voucherIndex === -1) return Promise.reject(new Error("Data inconsistency"));

    // 1. Add coins to user
    const updatedUser = { ...users[userIndex], coins: users[userIndex].coins + voucher.coins };
    const newUsers = [...users];
    newUsers[userIndex] = updatedUser;

    // 2. Mark voucher as redeemed
    const updatedVoucher = { ...vouchers[voucherIndex], redeemedBy: currentUser.uid, redeemedAt: Date.now() };
    const newVouchers = [...vouchers];
    newVouchers[voucherIndex] = updatedVoucher;

    // 3. Create history record
    const historyEntry: CoinHistory = {
        entryId: `ch-${Date.now()}`,
        uid: currentUser.uid,
        amount: voucher.coins,
        type: 'voucher_redeem',
        timestamp: Date.now()
    };
    
    setUsers(newUsers);
    setVouchers(newVouchers);
    setCoinHistory(prev => [historyEntry, ...prev]);
    addLog(`Voucher '${code}' redeemed by ${currentUser.username} for ${voucher.coins} coins.`);
    addToast(`Successfully redeemed ${voucher.coins} coins!`, 'success');
  };

  const requestWithdrawal = async (method: 'Easypaisa' | 'Jazzcash', accountName: string, accountNumber: string, amount: number): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in"));
    if (amount < 100) return Promise.reject(new Error("Withdrawal amount must be at least 100 coins."));
    if (amount > currentUser.coins) return Promise.reject(new Error("Insufficient coins for this withdrawal."));

    const newRequest: WithdrawalRequest = {
      requestId: `wr-${Date.now()}`,
      uid: currentUser.uid,
      username: currentUser.username,
      method,
      accountName,
      accountNumber,
      amount,
      status: 'pending',
      requestedAt: Date.now(),
    };

    setWithdrawalRequests(prev => [newRequest, ...prev]);
    addLog(`Withdrawal request submitted by ${currentUser.username} for ${amount} coins via ${method}.`);
    addToast('Withdrawal request submitted successfully!', 'success');
  };

  const createSquad = async (squadName: string): Promise<void> => {
      if (!currentUser) return Promise.reject(new Error("Not logged in."));
      if (currentUser.squadId) return Promise.reject(new Error("You are already in a squad."));

      const squadCode = Math.random().toString(36).substring(2, 6).toUpperCase();
      const squadId = `squad-${Date.now()}`;

      const newSquad: Squad = {
          squadId,
          name: squadName,
          squadCode,
          leaderUid: currentUser.uid,
          memberUids: [currentUser.uid],
      };

      setSquads(prev => [...prev, newSquad]);
      setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, squadId } : u));
      
      addLog(`${currentUser.username} created a new squad: ${squadName}.`);
      addToast(`Squad "${squadName}" created!`, 'success');
  };
  
  const joinSquad = async (squadCode: string): Promise<void> => {
      if (!currentUser) return Promise.reject(new Error("Not logged in."));
      if (currentUser.squadId) return Promise.reject(new Error("You are already in a squad."));

      const squadIndex = squads.findIndex(s => s.squadCode.toUpperCase() === squadCode.toUpperCase());
      if (squadIndex === -1) return Promise.reject(new Error("Invalid squad code."));

      const squad = squads[squadIndex];
      if (squad.memberUids.length >= 5) return Promise.reject(new Error("This squad is already full."));

      const updatedSquad = { ...squad, memberUids: [...squad.memberUids, currentUser.uid] };
      const newSquads = [...squads];
      newSquads[squadIndex] = updatedSquad;

      setSquads(newSquads);
      setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, squadId: squad.squadId } : u));

      addLog(`${currentUser.username} joined squad: ${squad.name}.`);
      addToast(`Successfully joined squad "${squad.name}"!`, 'success');
  };

  const leaveSquad = async (): Promise<void> => {
      if (!currentUser || !currentUser.squadId) return Promise.reject(new Error("You are not in a squad."));
      
      const squad = squads.find(s => s.squadId === currentUser.squadId);
      if (!squad) return Promise.reject(new Error("Squad not found."));

      if (squad.leaderUid === currentUser.uid) {
          // Leader leaves, disband squad
          setSquads(prev => prev.filter(s => s.squadId !== squad.squadId));
          setUsers(prev => prev.map(u => squad.memberUids.includes(u.uid) ? { ...u, squadId: undefined } : u));
          addToast(`You have disbanded the squad "${squad.name}".`, 'info');
      } else {
          // Member leaves
          const updatedSquad = { ...squad, memberUids: squad.memberUids.filter(uid => uid !== currentUser.uid) };
          setSquads(prev => prev.map(s => s.squadId === squad.squadId ? updatedSquad : s));
          setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, squadId: undefined } : u));
          addToast(`You have left the squad "${squad.name}".`, 'info');
      }
  };

  const sendSquadMessage = async (text: string): Promise<void> => {
    if (!currentUser || !currentUser.squadId) {
        return Promise.reject(new Error("You are not in a squad."));
    }
    if (!text.trim()) return Promise.resolve();

    const newMessage: SquadMessage = {
        messageId: `msg-${Date.now()}`,
        squadId: currentUser.squadId,
        senderUid: currentUser.uid,
        senderUsername: currentUser.username,
        text: text.trim(),
        timestamp: Date.now()
    };

    setSquadMessages(prev => [...prev, newMessage]);
    return Promise.resolve();
  };

  const createGroup = async (name: string, description: string, isPublic: boolean): Promise<string | undefined> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in."));
    
    const groupId = `group-${Date.now()}`;
    const newGroup: Group = {
        groupId,
        name,
        description,
        isPublic,
        ownerUid: currentUser.uid,
        memberUids: [currentUser.uid],
        createdAt: Date.now(),
        avatarUrl: `https://ui-avatars.com/api/?name=${name.replace(/\s/g, '+')}&background=random`,
        ...(!isPublic && { joinCode: Math.random().toString(36).substring(2, 8).toUpperCase() })
    };

    setGroups(prev => [...prev, newGroup]);
    setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, groupIds: [...(u.groupIds || []), groupId] } : u));

    addLog(`${currentUser.username} created a new group: ${name}.`);
    addToast(`Group "${name}" created successfully!`, 'success');
    return newGroup.joinCode;
  };

  const joinGroup = async (groupId: string, joinCode?: string): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in."));
    
    const groupIndex = groups.findIndex(g => g.groupId === groupId);
    if (groupIndex === -1) return Promise.reject(new Error("Group not found."));

    const group = groups[groupIndex];
    if (group.memberUids.includes(currentUser.uid)) return Promise.reject(new Error("You are already in this group."));
    if (!group.isPublic && group.joinCode !== joinCode) return Promise.reject(new Error("Invalid join code for this private group."));

    const updatedGroup = { ...group, memberUids: [...group.memberUids, currentUser.uid] };
    const newGroups = [...groups];
    newGroups[groupIndex] = updatedGroup;
    setGroups(newGroups);

    setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, groupIds: [...(u.groupIds || []), groupId] } : u));
    
    addLog(`${currentUser.username} joined group: ${group.name}.`);
    addToast(`Successfully joined group "${group.name}"!`, 'success');
  };

  const leaveGroup = async (groupId: string): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in."));

    const groupIndex = groups.findIndex(g => g.groupId === groupId);
    if (groupIndex === -1) return Promise.reject(new Error("Group not found."));

    const group = groups[groupIndex];
    if (!group.memberUids.includes(currentUser.uid)) return Promise.reject(new Error("You are not a member of this group."));
    if (group.ownerUid === currentUser.uid) return Promise.reject(new Error("Owners cannot leave their own group. Please disband it instead (feature coming soon)."));

    const updatedGroup = { ...group, memberUids: group.memberUids.filter(uid => uid !== currentUser.uid) };
    const newGroups = [...groups];
    newGroups[groupIndex] = updatedGroup;
    setGroups(newGroups);

    setUsers(prev => prev.map(u => u.uid === currentUser.uid ? { ...u, groupIds: (u.groupIds || []).filter(gId => gId !== groupId) } : u));
    
    addLog(`${currentUser.username} left group: ${group.name}.`);
    addToast(`You have left the group "${group.name}".`, 'info');
  };

  const setMatchReminder = async (matchId: string, enabled: boolean): Promise<void> => {
    if (!currentUser) return Promise.reject(new Error("Not logged in"));

    setUsers(prev => prev.map(u => {
        if (u.uid === currentUser.uid) {
            const newReminders = { ...(u.matchReminders || {}) };
            if (enabled) {
                newReminders[matchId] = true;
            } else {
                delete newReminders[matchId];
            }
            return { ...u, matchReminders: newReminders };
        }
        return u;
    }));

    addToast(`Reminder ${enabled ? 'set' : 'removed'} for the match.`, 'success');
    return Promise.resolve();
  };

  const addFriend = async (identifier: string): Promise<void> => {
      if (!currentUser) return Promise.reject(new Error("Not logged in"));
      const trimmedIdentifier = identifier.trim();
      if (!trimmedIdentifier) return Promise.reject(new Error("Identifier cannot be empty."));

      const targetUser = users.find(u => u.username.toLowerCase() === trimmedIdentifier.toLowerCase() || u.inGameUID === trimmedIdentifier);
      
      if (!targetUser) return Promise.reject(new Error("User not found."));
      if (targetUser.uid === currentUser.uid) return Promise.reject(new Error("You cannot add yourself as a friend."));
      if (currentUser.friendUids?.includes(targetUser.uid)) return Promise.reject(new Error(`${targetUser.username} is already your friend.`));

      setUsers(prev => prev.map(u => {
          if (u.uid === currentUser.uid) {
              return { ...u, friendUids: [...(u.friendUids || []), targetUser.uid] };
          }
          if (u.uid === targetUser.uid) {
              return { ...u, friendUids: [...(u.friendUids || []), currentUser.uid] };
          }
          return u;
      }));
      
      addToast(`You are now friends with ${targetUser.username}!`, 'success');
      return Promise.resolve();
  };

  const removeFriend = async (friendUid: string): Promise<void> => {
      if (!currentUser) return Promise.reject(new Error("Not logged in"));
      
      const friend = users.find(u => u.uid === friendUid);
      if (!friend) return Promise.reject(new Error("Friend not found."));

      setUsers(prev => prev.map(u => {
          if (u.uid === currentUser.uid) {
              return { ...u, friendUids: (u.friendUids || []).filter(id => id !== friendUid) };
          }
          if (u.uid === friendUid) {
              return { ...u, friendUids: (u.friendUids || []).filter(id => id !== currentUser.uid) };
          }
          return u;
      }));

      addToast(`${friend.username} has been removed from your friends list.`, 'info');
      return Promise.resolve();
  };
  
  // Admin functions
  const adminAddDeductCoins = async (uid: string, amount: number, reason: string): Promise<void> => {
     if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));
     
     const userIndex = users.findIndex(u => u.uid === uid);
     if (userIndex === -1) return Promise.reject(new Error("User not found"));
     const user = users[userIndex];
     
     if(user.coins + amount < 0) return Promise.reject(new Error("Cannot deduct more coins than user has"));

     const updatedUser = { ...user, coins: user.coins + amount };
     const newUsers = [...users];
     newUsers[userIndex] = updatedUser;

     const historyEntry: CoinHistory = {
        entryId: `ch-${Date.now()}`,
        uid: user.uid,
        amount,
        type: amount > 0 ? 'manual_add' : 'manual_deduct',
        timestamp: Date.now(),
        byAdmin: currentUser.uid,
        reason
    };

    setUsers(newUsers);
    setCoinHistory(prev => [historyEntry, ...prev]);
    addLog(`Admin ${currentUser.username} adjusted ${user.username}'s balance by ${amount} coins. Reason: ${reason}`, 'warning');
    addToast(`${user.username}'s coins adjusted by ${amount}.`, 'success');
  };

  const adminCreateVoucher = async (amount: number, theme: string): Promise<void> => {
      if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));
      
      const code = await generateVoucherCode(theme, amount);

      if (vouchers.some(v => v.code === code)) {
          addToast("Generated code already exists, try again.", "error");
          return Promise.reject(new Error("Duplicate code"));
      }

      const newVoucher: Voucher = {
          code,
          coins: amount,
          createdBy: currentUser.uid,
          redeemedBy: null,
          createdAt: Date.now(),
          redeemedAt: null
      };

      setVouchers(prev => [newVoucher, ...prev]);
      addLog(`Admin ${currentUser.username} created voucher '${code}' for ${amount} coins.`);
      addToast(`Voucher ${code} created for ${amount} coins.`, 'success');
  };
  
  const adminCreateMatch = async (matchData: Omit<Match, 'matchId' | 'status' | 'players' | 'waitlist' | 'playersCount' | 'autoCancelled'>): Promise<void> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));

    const newMatch: Match = {
      ...matchData,
      matchId: `${matchData.type.toLowerCase()}-${Date.now()}`,
      status: MatchStatus.OPEN,
      players: [],
      waitlist: [],
      playersCount: 0,
      autoCancelled: false,
    };

    setMatches(prev => [newMatch, ...prev].sort((a, b) => a.scheduledAt - b.scheduledAt));
    addLog(`Admin ${currentUser.username} created a new match: ${newMatch.title}`, 'info', { matchId: newMatch.matchId });
    addToast(`New match "${newMatch.title}" has been created successfully.`, 'success');
  };

  const adminCancelMatch = async (matchId: string, reason: string): Promise<void> => {
      // Implementation for manual cancellation and refund
      // This is a complex operation: find match, find all players, refund each one, update match status.
      addToast(`Functionality for canceling match ${matchId} is not fully implemented in this mock.`, 'info');
      addLog(`Admin triggered cancellation for match ${matchId}. Reason: ${reason}`, 'warning');
  };

  const adminSendRoomDetails = async (matchId: string, roomId: string, roomPassword: string): Promise<void> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));

    const matchIndex = matches.findIndex(m => m.matchId === matchId);
    if (matchIndex === -1) return Promise.reject(new Error("Match not found"));

    const match = matches[matchIndex];
    if (match.players.length === 0) {
        addToast("Cannot send details, no players have joined.", 'error');
        return Promise.reject(new Error("No players in match"));
    }

    const updatedMatch = {
        ...match,
        status: MatchStatus.IN_PROGRESS,
        roomId,
        roomPassword,
    };
    const newMatches = [...matches];
    newMatches[matchIndex] = updatedMatch;
    setMatches(newMatches);

    const roomDetailsNotifications: Notification[] = match.players.map(uid => ({
        id: `room-details-${matchId}-${uid}-${Date.now()}`,
        message: `Room details for "${match.title}": ID: ${roomId}, Pass: ${roomPassword}`,
        type: 'info',
        recipientUid: uid,
    }));

    setNotifications(prev => [...prev, ...roomDetailsNotifications]);

    addLog(`Admin ${currentUser.username} sent room details for match ${match.title}`, 'warning', { matchId });
    addToast('Room details sent to all players!', 'success');
  };

  const adminSubmitMatchResults = async (matchId: string, results: PlayerResultInput[], winners?: string[]): Promise<void> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));

    const matchIndex = matches.findIndex(m => m.matchId === matchId);
    if (matchIndex === -1) return Promise.reject(new Error("Match not found."));

    const match = matches[matchIndex];
    if (match.status === MatchStatus.COMPLETED) return Promise.reject(new Error("Match results already submitted."));

    const totalCollected = match.costPerSlot * match.playersCount;
    let prizeResult: prizeCalculator.PayoutResult;

    switch (match.type) {
        case MatchType.BR_SURVIVAL:
            const rankedPlayers = results.sort((a, b) => a.rank - b.rank).map(r => r.uid);
            prizeResult = prizeCalculator.calculateBRSurvivalPayouts(totalCollected, rankedPlayers);
            break;
        case MatchType.BR_PERKILL:
            prizeResult = prizeCalculator.calculateBRPerKillPayouts(totalCollected, results);
            break;
        case MatchType.CS_DUO:
        case MatchType.CS_SQUAD:
            if (!winners || winners.length === 0) return Promise.reject(new Error("No winners selected for CS match."));
            const losers = match.players.filter(p => !winners!.includes(p));
            prizeResult = prizeCalculator.calculateTeamMatchPayouts(match.type, winners, losers);
            break;
        case MatchType.ONE_V_ONE:
            if (!winners || winners.length !== 1) return Promise.reject(new Error("Exactly one winner must be selected for 1v1."));
            const winnerUid = winners[0];
            const loserUid = match.players.find(p => p !== winnerUid);
            if (!loserUid) return Promise.reject(new Error("Could not determine loser."));
            prizeResult = prizeCalculator.calculate1v1Payouts(winnerUid, loserUid);
            break;
        default:
             // Includes TOURNAMENT type for now - manual prize distribution
            prizeResult = { payouts: [], ownerShare: totalCollected, log: "Manual prize distribution for this match type." };
            addToast("Match completed. Please distribute prizes manually.", 'info');
    }

    // "Transactional" State Update
    setUsers(currentUsers => {
        const usersMap = new Map(currentUsers.map(u => [u.uid, { ...u }]));
        prizeResult.payouts.forEach(({ uid, payout }) => {
            if (usersMap.has(uid)) {
                const user = usersMap.get(uid)!;
                user.coins += payout;
            }
        });
        return Array.from(usersMap.values());
    });

    setCoinHistory(currentHistory => {
        const newHistoryEntries: CoinHistory[] = prizeResult.payouts.map(({ uid, payout }) => ({
            entryId: `ch-${Date.now()}-${uid}`,
            uid,
            amount: payout,
            type: 'payout',
            matchId: match.matchId,
            timestamp: Date.now(),
            byAdmin: currentUser.uid,
        }));
        return [...newHistoryEntries, ...currentHistory];
    });

    setMatches(currentMatches => {
        const newMatches = [...currentMatches];
        const matchResultData = results.map(r => {
            const payout = prizeResult.payouts.find(p => p.uid === r.uid)?.payout || 0;
            return { ...r, payout };
        });
        newMatches[matchIndex] = {
            ...match,
            status: MatchStatus.COMPLETED,
            results: matchResultData,
            ownerShare: prizeResult.ownerShare,
        };
        return newMatches;
    });

    addLog(`Prize distribution for ${match.title} (${match.matchId}) completed by ${currentUser.username}. ${prizeResult.log}`, 'info');
    addToast(`Prizes for ${match.title} distributed successfully!`, 'success');
};


  const adminSummarizeLogs = async (logsToSummarize: SystemLog[]): Promise<string> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject("Unauthorized");
    if (logsToSummarize.length === 0) {
        return Promise.resolve("No logs match the current filters to summarize.");
    }
    return summarizeLogs(logsToSummarize);
  };

  const adminApproveWithdrawal = async (requestId: string): Promise<void> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));

    const requestIndex = withdrawalRequests.findIndex(r => r.requestId === requestId);
    if (requestIndex === -1) return Promise.reject(new Error("Request not found"));
    
    const request = withdrawalRequests[requestIndex];
    if (request.status !== 'pending') return Promise.reject(new Error("Request already processed"));

    const userIndex = users.findIndex(u => u.uid === request.uid);
    if (userIndex === -1) return Promise.reject(new Error("User not found"));
    
    const user = users[userIndex];
    if (user.coins < request.amount) {
        // Auto-decline if user no longer has funds
        await adminDeclineWithdrawal(requestId, "Insufficient funds at time of approval.");
        // FIX: Changed toast type from 'warning' to 'error' as 'warning' is not a valid type for addToast.
        addToast(`Request declined automatically for ${user.username} due to insufficient funds.`, 'error');
        return Promise.reject(new Error("Insufficient funds"));
    }

    // 1. Deduct coins from user
    const updatedUser = { ...user, coins: user.coins - request.amount };
    const newUsers = [...users];
    newUsers[userIndex] = updatedUser;
    
    // 2. Add to coin history
    const historyEntry: CoinHistory = {
        entryId: `ch-${Date.now()}`,
        uid: user.uid,
        amount: -request.amount,
        type: 'withdrawal',
        timestamp: Date.now(),
        byAdmin: currentUser.uid,
        reason: `Withdrawal via ${request.method}`
    };

    // 3. Update request status
    const updatedRequest = { ...request, status: 'approved' as const, processedAt: Date.now(), processedBy: currentUser.uid };
    const newRequests = [...withdrawalRequests];
    newRequests[requestIndex] = updatedRequest;

    setUsers(newUsers);
    setCoinHistory(prev => [historyEntry, ...prev]);
    setWithdrawalRequests(newRequests);
    addLog(`Admin ${currentUser.username} approved withdrawal request ${requestId} for ${request.amount} coins to ${user.username}.`);
    addToast(`Withdrawal for ${user.username} approved.`, 'success');
  };

  const adminDeclineWithdrawal = async (requestId: string, reason: string): Promise<void> => {
    if (!currentUser || !currentUser.isAdmin) return Promise.reject(new Error("Unauthorized"));
    
    const requestIndex = withdrawalRequests.findIndex(r => r.requestId === requestId);
    if (requestIndex === -1) return Promise.reject(new Error("Request not found"));

    const request = withdrawalRequests[requestIndex];
    if (request.status !== 'pending') return Promise.reject(new Error("Request already processed"));

    const updatedRequest = {
        ...request,
        status: 'declined' as const,
        processedAt: Date.now(),
        processedBy: currentUser.uid,
        declineReason: reason,
    };
    const newRequests = [...withdrawalRequests];
    newRequests[requestIndex] = updatedRequest;

    setWithdrawalRequests(newRequests);
    addLog(`Admin ${currentUser.username} declined withdrawal request ${requestId} for ${request.username}. Reason: ${reason}`, 'warning');
    addToast(`Withdrawal for ${request.username} declined.`, 'info');
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <AppContext.Provider value={{ 
        currentUser,
        isAuthenticated: !!currentUser,
        isAdmin: currentUser?.isAdmin || false,
        users, matches, vouchers, coinHistory, logs,
        squads,
        groups,
        squadMessages,
        notifications,
        withdrawalRequests,
        loading,
        toasts,
        login, register, logout,
        joinMatch, joinWaitlist, redeemVoucher, requestWithdrawal,
        createSquad, joinSquad, leaveSquad, sendSquadMessage,
        createGroup, joinGroup, leaveGroup,
        setMatchReminder, addFriend, removeFriend,
        adminAddDeductCoins, adminCreateVoucher, adminCreateMatch, adminCancelMatch, adminSubmitMatchResults,
        adminSummarizeLogs, adminApproveWithdrawal, adminDeclineWithdrawal, adminSendRoomDetails,
        addToast,
        dismissNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};

// Mock data generation moved to a separate file for clarity
// but included here to reduce file count.
const mockData = {
    // see mockData.ts
}