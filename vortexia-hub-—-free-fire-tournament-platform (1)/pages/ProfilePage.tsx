import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Navigate } from 'react-router-dom';
import { ADMIN_WHATSAPP_NUMBER } from '../constants';
import { CoinHistory, MatchStatus, MatchType, User } from '../types';
import { 
    PlusCircleIcon, MinusCircleIcon, GiftIcon, CogIcon, ArrowUturnLeftIcon, 
    UsersIcon, CopyIcon, CheckCircleIcon, WhatsAppIcon, CloseIcon, UserIcon,
    GamepadIcon, TrophyIcon, CoinIcon, BellIcon, BellSlashIcon, UserPlusIcon, UserMinusIcon
} from '../components/Icons';
import SquadPanel from '../components/SquadPanel';

const HistoryIcon: React.FC<{type: CoinHistory['type']}> = ({ type }) => {
    const iconBaseClass = "h-6 w-6";
    const wrapperBaseClass = "w-10 h-10 rounded-full flex items-center justify-center mr-4 flex-shrink-0";

    switch(type) {
        case 'entry_fee':
        case 'withdrawal':
            return (
                <div className={`${wrapperBaseClass} bg-red-500/10`}>
                    <MinusCircleIcon className={`${iconBaseClass} text-red-500`} />
                </div>
            );
        case 'payout':
            return (
                <div className={`${wrapperBaseClass} bg-green-500/10`}>
                    <PlusCircleIcon className={`${iconBaseClass} text-green-500`} />
                </div>
            );
        case 'voucher_redeem':
            return (
                <div className={`${wrapperBaseClass} bg-yellow-400/10`}>
                    <GiftIcon className={`${iconBaseClass} text-yellow-400`} />
                </div>
            );
        case 'manual_add':
            return (
                 <div className={`${wrapperBaseClass} bg-blue-400/10`}>
                    <CogIcon className={`${iconBaseClass} text-blue-400`} />
                </div>
            );
        case 'manual_deduct':
            return (
                 <div className={`${wrapperBaseClass} bg-red-400/10`}>
                    <CogIcon className={`${iconBaseClass} text-red-400`} />
                </div>
            );
        case 'refund':
             return (
                <div className={`${wrapperBaseClass} bg-gray-400/20`}>
                    <ArrowUturnLeftIcon className={`${iconBaseClass} text-gray-300`} />
                </div>
            );
        case 'referral_bonus':
            return (
                <div className={`${wrapperBaseClass} bg-purple-400/10`}>
                    <UsersIcon className={`${iconBaseClass} text-purple-400`} />
                </div>
            );
        default:
            return <div className={wrapperBaseClass}></div>; // Fallback for alignment
    }
}

const WithdrawalModal: React.FC<{ method: 'Easypaisa' | 'Jazzcash', onClose: () => void }> = ({ method, onClose }) => {
    const { currentUser, requestWithdrawal, addToast } = useAppContext();
    const [accountName, setAccountName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    
    const handleRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = parseInt(amount);
        if (!currentUser) return;
        if (numericAmount < 100) {
            addToast("Minimum withdrawal amount is 100 coins.", "error");
            return;
        }
        if (numericAmount > currentUser.coins) {
            addToast("You don't have enough coins for this withdrawal.", "error");
            return;
        }
        setLoading(true);
        try {
            await requestWithdrawal(method, accountName, accountNumber, numericAmount);
            onClose();
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gradient-to-br from-brand-secondary to-brand-primary rounded-lg w-full max-w-md border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Redeem via {method}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </header>
                <form onSubmit={handleRequest} className="p-6 space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Account Holder Name</label>
                        <input type="text" value={accountName} onChange={e => setAccountName(e.target.value)} required className="w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">{method} Account Number</label>
                        <input type="tel" value={accountNumber} onChange={e => setAccountNumber(e.target.value.replace(/[^0-9]/g, ''))} required className="w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Amount to Withdraw (Min 100)</label>
                        <input type="number" value={amount} min="100" max={currentUser?.coins || 100} onChange={e => setAmount(e.target.value)} required className="w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                    </div>
                    <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const ProfileStats: React.FC<{ stats: { played: number; winnings: number; winRate: number; } }> = ({ stats }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-secondary p-5 rounded-lg border-l-4 border-blue-500 flex items-center justify-between shadow-lg">
            <div>
                <p className="text-sm font-medium text-gray-400">Matches Played</p>
                <p className="text-3xl font-bold text-white">{stats.played}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-500/20">
                <GamepadIcon className="h-7 w-7 text-blue-400" />
            </div>
        </div>
        <div className="bg-brand-secondary p-5 rounded-lg border-l-4 border-yellow-500 flex items-center justify-between shadow-lg">
            <div>
                <p className="text-sm font-medium text-gray-400">Total Winnings</p>
                <p className="text-3xl font-bold text-white">{stats.winnings.toLocaleString()}</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-500/20">
                <CoinIcon className="h-7 w-7 text-yellow-400" />
            </div>
        </div>
        <div className="bg-brand-secondary p-5 rounded-lg border-l-4 border-green-500 flex items-center justify-between shadow-lg">
            <div>
                <p className="text-sm font-medium text-gray-400">Win Rate</p>
                <p className="text-3xl font-bold text-white">{stats.winRate}%</p>
            </div>
            <div className="p-3 rounded-full bg-green-500/20">
                <TrophyIcon className="h-7 w-7 text-green-400" />
            </div>
        </div>
    </div>
);


const ProfileInfoCard = () => {
    const { currentUser } = useAppContext();
    const [isCopied, setIsCopied] = useState(false);
    const { addToast } = useAppContext();

     useEffect(() => {
        if (isCopied) {
            const timer = setTimeout(() => setIsCopied(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [isCopied]);

    const handleCopyCode = () => {
        if(!currentUser) return;
        navigator.clipboard.writeText(currentUser.referralCode);
        addToast('Referral code copied to clipboard!', 'success');
        setIsCopied(true);
    };

    if(!currentUser) return null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-8">
                <div className="bg-gradient-to-br from-brand-secondary to-brand-primary p-6 rounded-lg shadow-lg border border-white/10 flex flex-col items-center text-center">
                     <img src={currentUser.avatarUrl} alt="avatar" className="h-24 w-24 rounded-full border-4 border-brand-purple mb-4" />
                     <h2 className="text-2xl font-bold text-white">{currentUser.username}</h2>
                     <p className="text-sm text-gray-400">{currentUser.email}</p>
                     <div className="w-full my-6 border-t border-white/10"></div>
                     <div className="space-y-3 text-gray-300 text-left w-full">
                        <p><strong>In-Game Name:</strong> {currentUser.inGameName}</p>
                        <p><strong>In-Game UID:</strong> {currentUser.inGameUID}</p>
                        <p><strong>Phone:</strong> {currentUser.phoneNumber}</p>
                        <div className="flex justify-between items-center">
                            <strong>Coins:</strong>
                            <span className="font-bold text-2xl text-yellow-400 flex items-center">{currentUser.coins}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="lg:col-span-2">
                 <div className="bg-brand-secondary p-6 rounded-lg shadow-lg border border-white/10 text-center animate-subtle-pulse h-full flex flex-col justify-center">
                    <h3 className="font-semibold text-xl text-white mb-3">Share & Earn!</h3>
                    <p className="text-sm text-gray-400 mb-4">Share your referral code with friends. You both get 20 bonus coins when they sign up!</p>
                    <div className="bg-brand-primary p-3 rounded-md border-2 border-dashed border-white/10">
                        <span className="font-mono text-2xl text-brand-green tracking-widest">{currentUser.referralCode}</span>
                    </div>
                     <button
                        onClick={handleCopyCode}
                        className={`w-full mt-4 flex items-center justify-center py-2 px-4 rounded-md font-bold text-white transition-all duration-300 ${isCopied ? 'bg-green-600' : 'bg-brand-accent hover:bg-red-700'}`}
                    >
                        {isCopied ? (
                            <><CheckCircleIcon className="h-5 w-5 mr-2"/><span>Copied!</span></>
                        ) : (
                           <><CopyIcon className="h-5 w-5 mr-2"/><span>Copy Code</span></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

const WalletPanel = () => {
    const { currentUser, coinHistory, redeemVoucher, addToast, matches } = useAppContext();
    const [voucherCode, setVoucherCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [withdrawalMethod, setWithdrawalMethod] = useState<'Easypaisa' | 'Jazzcash' | null>(null);
    const [historyFilter, setHistoryFilter] = useState<string>('all');

     const userCoinHistory = useMemo(() => {
        if (!currentUser) return [];

        const matchesMap = new Map(matches.map(m => [m.matchId, m]));

        return coinHistory
            .filter(h => {
                if (h.uid !== currentUser.uid) return false;

                const isMatchTransaction = h.type === 'entry_fee' || h.type === 'payout' || h.type === 'refund';

                switch (historyFilter) {
                    case 'all':
                        return true;
                    case 'other':
                        return !isMatchTransaction;
                    default: // BR, CS, 1v1
                        if (!isMatchTransaction || !h.matchId) return false;
                        const match = matchesMap.get(h.matchId);
                        if (!match) return false;

                        if (historyFilter === 'BR') {
                            return match.type === MatchType.BR_PERKILL || match.type === MatchType.BR_SURVIVAL;
                        }
                        if (historyFilter === 'CS') {
                            return match.type === MatchType.CS_DUO || match.type === MatchType.CS_SQUAD;
                        }
                        if (historyFilter === '1v1') {
                            return match.type === MatchType.ONE_V_ONE;
                        }
                        return false;
                }
            })
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 10);
    }, [coinHistory, currentUser, matches, historyFilter]);

    const handleRedeem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!voucherCode.trim()) {
            addToast("Please enter a voucher code.", "error");
            return;
        }
        setLoading(true);
        try {
            await redeemVoucher(voucherCode);
            setVoucherCode('');
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const FILTERS = [
        { id: 'all', label: 'All' },
        { id: 'BR', label: 'BR' },
        { id: 'CS', label: 'CS' },
        { id: '1v1', label: '1v1' },
        { id: 'other', label: 'Other' },
    ];

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 {/* Redeem Voucher Card */}
                <div className="bg-brand-secondary p-6 rounded-lg shadow-lg border border-white/10">
                    <h2 className="text-2xl font-bold text-white mb-4">My Wallet</h2>
                     <div className="bg-brand-primary/50 border border-white/10 p-4 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                        <div className='flex-grow'>
                            <h4 className='font-bold text-brand-green'>Need More Coins?</h4>
                            <p className="text-sm text-gray-300">Contact an admin on WhatsApp to purchase more coins securely.</p>
                        </div>
                        <a href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER.replace('+', '')}`} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 inline-flex items-center justify-center bg-green-500 text-white font-bold py-2 px-4 rounded-full hover:bg-green-600 transition-colors">
                             <WhatsAppIcon className="h-5 w-5 mr-2" />
                             Contact Admin
                        </a>
                     </div>
                    <form onSubmit={handleRedeem} className="mb-6">
                        <label className="block text-sm font-medium text-gray-300 mb-2">Have a Voucher?</label>
                        <div className="flex space-x-2">
                            <input 
                                type="text" 
                                value={voucherCode}
                                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                placeholder="ENTER VOUCHER CODE" 
                                className="flex-grow p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent font-mono tracking-wider transition-all"
                            />
                            <button type="submit" disabled={loading} className="bg-brand-accent text-white font-bold py-2 px-6 rounded-md hover:bg-red-700 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)] disabled:bg-gray-600">
                                {loading ? '...' : 'Redeem'}
                            </button>
                        </div>
                    </form>
                    <div className="border-t border-white/10 pt-6">
                        <h3 className="text-xl font-bold text-white mb-3">Redeem Coins</h3>
                        <p className="text-sm text-gray-400 mb-4">Request a withdrawal of your coin balance. An admin will process your request shortly.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button onClick={() => setWithdrawalMethod('Easypaisa')} className="w-full bg-green-600 text-white font-bold py-3 rounded-md hover:bg-green-700 transition-all">Redeem via Easypaisa</button>
                            <button onClick={() => setWithdrawalMethod('Jazzcash')} className="w-full bg-red-600 text-white font-bold py-3 rounded-md hover:bg-red-700 transition-all">Redeem via Jazzcash</button>
                        </div>
                    </div>
                </div>
                {/* Coin History Card */}
                <div className="bg-brand-secondary p-6 rounded-lg shadow-lg border border-white/10">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
                        <h3 className="text-2xl font-bold text-white">Recent History</h3>
                        <div className="flex bg-brand-primary p-1 rounded-full text-sm self-start sm:self-center">
                            {FILTERS.map(filter => (
                                <button
                                    key={filter.id}
                                    onClick={() => setHistoryFilter(filter.id)}
                                    className={`px-3 py-1 font-semibold rounded-full transition-colors whitespace-nowrap ${historyFilter === filter.id ? 'bg-brand-accent text-white' : 'text-gray-300 hover:bg-white/5'}`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-3 max-h-[26rem] overflow-y-auto pr-2">
                        {userCoinHistory.length > 0 ? userCoinHistory.map(item => (
                            <div key={item.entryId} className="flex justify-between items-center bg-brand-primary p-3 rounded-md border border-white/5">
                                <div className="flex items-center">
                                    <HistoryIcon type={item.type} />
                                    <div>
                                        <p className="font-medium text-white capitalize">{item.type.replace(/_/g, ' ')}</p>
                                        <p className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                                <span className={`font-bold text-lg ${item.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {item.amount >= 0 ? `+${item.amount}` : item.amount}
                                </span>
                            </div>
                        )) : <p className="text-gray-400 text-center p-4 italic">No transactions match the selected filter.</p>}
                    </div>
                </div>
            </div>
             {withdrawalMethod && <WithdrawalModal method={withdrawalMethod} onClose={() => setWithdrawalMethod(null)} />}
        </>
    );
}

const UpcomingMatchesPanel: React.FC = () => {
    const { currentUser, matches, setMatchReminder } = useAppContext();

    const upcomingJoinedMatches = useMemo(() => {
        if (!currentUser) return [];
        return matches.filter(m => m.status === MatchStatus.OPEN && m.players.includes(currentUser.uid))
            .sort((a,b) => a.scheduledAt - b.scheduledAt);
    }, [currentUser, matches]);

    if (upcomingJoinedMatches.length === 0) {
        return (
            <div className="text-center bg-brand-secondary p-8 rounded-lg border border-white/10">
                <p className="text-gray-400">You haven't joined any upcoming matches.</p>
            </div>
        )
    }

    return (
        <div className="bg-brand-secondary p-6 rounded-lg border border-white/10">
            <h3 className="text-2xl font-bold text-white mb-4">My Upcoming Matches</h3>
            <div className="space-y-3">
                {upcomingJoinedMatches.map(match => {
                    const hasReminder = !!currentUser?.matchReminders?.[match.matchId];
                    return (
                        <div key={match.matchId} className="flex justify-between items-center bg-brand-primary p-3 rounded-md border border-white/5">
                            <div>
                                <p className="font-medium text-white">{match.title}</p>
                                <p className="text-xs text-gray-400">{new Date(match.scheduledAt).toLocaleString()}</p>
                            </div>
                            <button onClick={() => setMatchReminder(match.matchId, !hasReminder)} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label={hasReminder ? 'Remove reminder' : 'Set reminder'}>
                                {hasReminder ? <BellIcon className="h-6 w-6 text-yellow-400" /> : <BellSlashIcon className="h-6 w-6 text-gray-500" />}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

const FriendsPanel: React.FC = () => {
    const { currentUser, users, addFriend, removeFriend, addToast } = useAppContext();
    const [identifier, setIdentifier] = useState('');
    const [loading, setLoading] = useState(false);

    const friends = useMemo(() => {
        if (!currentUser?.friendUids) return [];
        const friendsMap = new Map(users.map(u => [u.uid, u]));
        return currentUser.friendUids.map(uid => friendsMap.get(uid)).filter(Boolean) as User[];
    }, [currentUser, users]);

    const handleAddFriend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await addFriend(identifier);
            setIdentifier('');
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };
    
    return (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <div className="bg-brand-secondary p-6 rounded-lg border border-white/10">
                    <h3 className="text-2xl font-bold text-white mb-4">Add Friend</h3>
                     <form onSubmit={handleAddFriend} className="space-y-3">
                        <input
                            type="text"
                            value={identifier}
                            onChange={e => setIdentifier(e.target.value)}
                            placeholder="Username or In-Game UID"
                            className="w-full p-3 bg-brand-primary rounded-md border border-white/10"
                        />
                        <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-brand-accent text-white py-2 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500">
                           <UserPlusIcon className="h-5 w-5" /> {loading ? 'Adding...' : 'Add Friend'}
                        </button>
                    </form>
                </div>
            </div>
            <div className="lg:col-span-2">
                <div className="bg-brand-secondary p-6 rounded-lg border border-white/10">
                    <h3 className="text-2xl font-bold text-white mb-4">My Friends ({friends.length})</h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {friends.length > 0 ? friends.map(friend => (
                            <div key={friend.uid} className="flex justify-between items-center bg-brand-primary p-3 rounded-md border border-white/5">
                                <div className="flex items-center gap-3">
                                    <img src={friend.avatarUrl} alt={friend.username} className="h-10 w-10 rounded-full" />
                                    <div>
                                        <p className="font-bold text-white">{friend.username}</p>
                                        <p className="text-sm text-gray-400">{friend.inGameName}</p>
                                    </div>
                                </div>
                                <button onClick={() => removeFriend(friend.uid)} className="p-2 rounded-full hover:bg-red-500/20 transition-colors" aria-label={`Remove ${friend.username}`}>
                                    <UserMinusIcon className="h-6 w-6 text-red-400" />
                                </button>
                            </div>
                        )) : <p className="text-gray-500 italic text-center p-4">You have no friends yet. Add one!</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};


const ProfilePage: React.FC = () => {
    const { currentUser, matches } = useAppContext();
    const [activeTab, setActiveTab] = useState('profile');

    const userStats = useMemo(() => {
        if (!currentUser || !matches) {
            return { played: 0, winnings: 0, winRate: 0, wins: 0 };
        }

        const playedMatches = matches.filter(m =>
            m.status === MatchStatus.COMPLETED &&
            m.players.includes(currentUser.uid) &&
            m.results
        );

        const played = playedMatches.length;
        if (played === 0) {
            return { played: 0, winnings: 0, winRate: 0, wins: 0 };
        }

        let winnings = 0;
        let wins = 0;

        playedMatches.forEach(match => {
            const userResult = match.results?.find(r => r.uid === currentUser.uid);
            if (userResult) {
                winnings += userResult.payout;
                // A "win" is counted as achieving Rank 1
                if (userResult.rank === 1) {
                    wins++;
                }
            }
        });

        const winRate = Math.round((wins / played) * 100);

        return { played, winnings, winRate, wins };
    }, [currentUser, matches]);

    if (!currentUser) {
        return <Navigate to="/auth" />;
    }

    const TABS = [
        { id: 'profile', label: 'Profile', icon: UserIcon },
        { id: 'wallet', label: 'Wallet & History', icon: GiftIcon },
        { id: 'squad', label: 'My Squad', icon: UsersIcon },
        { id: 'friends', label: 'Friends', icon: UsersIcon },
    ];

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8 border-b border-white/10">
                <div className="flex items-center space-x-2 sm:space-x-4">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-3 sm:px-4 py-3 font-semibold text-sm sm:text-base border-b-2 transition-all ${activeTab === tab.id ? 'border-brand-accent text-white' : 'border-transparent text-gray-400 hover:text-white'}`}
                        >
                            <tab.icon className="h-5 w-5" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="animate-fade-in">
                {activeTab === 'profile' && (
                    <div className="space-y-8">
                        <ProfileInfoCard />
                        <div>
                            <h2 className="text-3xl font-bold text-white mb-6 border-l-4 border-brand-accent pl-4">Player Statistics</h2>
                            <ProfileStats stats={userStats} />
                        </div>
                         <div>
                            <h2 className="text-3xl font-bold text-white mb-6 border-l-4 border-brand-accent pl-4">Match Reminders</h2>
                            <UpcomingMatchesPanel />
                        </div>
                    </div>
                )}
                {activeTab === 'wallet' && <WalletPanel />}
                {activeTab === 'squad' && <SquadPanel />}
                {activeTab === 'friends' && <FriendsPanel />}
            </div>
        </div>
    );
};

export default ProfilePage;