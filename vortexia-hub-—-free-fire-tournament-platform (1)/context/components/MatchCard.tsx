import React, { useState, useEffect } from 'react';
import { Match, User, MatchType } from '../types';
import { CoinIcon, UsersGroupIcon, ClockIcon, CheckIcon, InfoIcon, CloseIcon, TrophyIcon } from './Icons';
import { useAppContext } from '../context/AppContext';
import { MATCH_RULES, BR_SURVIVAL_FIXED_PAYOUTS, BR_PER_KILL_REWARD, BR_PER_KILL_BONUSES } from '../constants';

interface MatchCardProps {
  match: Match;
}

interface AvatarProps {
  user?: User;
  size?: number;
}

const Avatar: React.FC<AvatarProps> = ({ user, size = 8 }) => {
    if (!user) return null;

    const sizeClasses = `h-${size} w-${size}`;

    return (
        <div className="relative group">
            <div className={`${sizeClasses} rounded-full bg-brand-primary border-2 border-brand-secondary flex items-center justify-center font-bold text-white overflow-hidden`}>
                <img src={user.avatarUrl} alt={user.username} className="h-full w-full object-cover" />
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-2 w-max max-w-xs bg-black/80 text-white text-xs rounded py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none left-1/2 -translate-x-1/2 z-10">
                <p className="font-bold">{user.username}</p>
                <p className="font-mono text-gray-300">{user.inGameUID}</p>
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-black/80"></div>
            </div>
        </div>
    );
};

interface RulesModalProps {
  matchType: MatchType;
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ matchType, onClose }) => {
    const rulesData = MATCH_RULES[matchType];

    if (!rulesData) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-brand-secondary rounded-lg w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-white/10" onClick={(e) => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <div className="flex items-center">
                        <TrophyIcon className="h-6 w-6 text-yellow-400 mr-3" />
                        <h2 className="text-xl font-bold text-white">{rulesData.title}</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </header>
                <main className="p-6 overflow-y-auto text-gray-300">
                    <ul className="space-y-3 list-disc list-inside">
                        {rulesData.rules.map((rule, index) => (
                            <li key={index}>{rule}</li>
                        ))}
                    </ul>
                </main>
                <footer className="p-4 border-t border-white/10 text-right">
                   <button onClick={onClose} className="bg-brand-accent text-white font-bold py-2 px-6 rounded-md hover:bg-red-700 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                        Got it
                    </button>
                </footer>
            </div>
        </div>
    );
};

const PrizeBreakdown: React.FC<{ match: Match }> = ({ match }) => {
    const renderListItem = (label: string, value: string | number, valueClass: string = 'text-yellow-400') => (
        <li className="flex justify-between items-center py-2 border-b border-white/5 last:border-b-0">
            <span className="text-gray-300">{label}</span>
            <span className={`font-bold text-lg ${valueClass}`}>{value} Coins</span>
        </li>
    );

    switch (match.type) {
        case MatchType.BR_SURVIVAL:
            return (
                <ul className="space-y-1">
                    {BR_SURVIVAL_FIXED_PAYOUTS.map((payout, index) => (
                        renderListItem(`Rank ${index + 1}`, payout)
                    ))}
                </ul>
            );
        case MatchType.BR_PERKILL:
            return (
                <ul className="space-y-1">
                    {renderListItem('Per Kill', BR_PER_KILL_REWARD, 'text-green-400')}
                    {Object.entries(BR_PER_KILL_BONUSES).map(([rank, bonus]) => (
                        renderListItem(`Rank ${rank} Bonus`, bonus)
                    ))}
                </ul>
            );
        case MatchType.ONE_V_ONE:
            return (
                <ul className="space-y-1">
                    {renderListItem('Winner', 150)}
                    {renderListItem('Loser', 30, 'text-gray-400')}
                </ul>
            );
        case MatchType.CS_DUO:
        case MatchType.CS_SQUAD:
             const totalPrize = match.prize.match(/\d+/)?.[0] || 'N/A';
             const teamSize = match.type === MatchType.CS_DUO ? 2 : 4;
             const prizePerPlayer = totalPrize !== 'N/A' ? Math.floor(parseInt(totalPrize) / teamSize) : 'N/A';
             return (
                 <div className="text-center bg-brand-primary p-4 rounded-lg border border-white/10">
                    <p className="text-gray-300">Total for Winning Team</p>
                    <p className="text-3xl font-bold text-yellow-400 my-1">{totalPrize} Coins</p>
                    <p className="text-sm text-gray-400">({prizePerPlayer} Coins per player)</p>
                 </div>
             );
        default:
            return <p className="text-center text-xl font-bold text-yellow-400 bg-brand-primary p-4 rounded-lg">{match.prize}</p>;
    }
};


const MatchDetailsModal: React.FC<{ match: Match; onClose: () => void; isRegistrationOpen: boolean; timeLeft: string; }> = ({ match, onClose, isRegistrationOpen, timeLeft }) => {
    const { joinMatch, joinWaitlist, addToast, currentUser, users } = useAppContext();

    const isJoined = currentUser && match.players.includes(currentUser.uid);
    const isFull = match.playersCount >= match.slots;
    const isOnWaitlist = currentUser && match.waitlist?.includes(currentUser.uid);

    const getButtonState = () => {
        if (!isRegistrationOpen) return { content: 'Registration Closed', disabled: true, className: 'bg-red-800 cursor-not-allowed', action: 'none' };
        if (isJoined) return { content: 'Already Joined', disabled: true, className: 'bg-gray-500 cursor-not-allowed', action: 'none' };
        if (isOnWaitlist) return { content: <div className="flex items-center justify-center"><CheckIcon className="h-5 w-5 mr-2" /><span>On Waitlist</span></div>, disabled: true, className: 'bg-purple-700 cursor-not-allowed', action: 'none' };
        if (isFull) return { content: 'Join Waitlist', disabled: false, className: 'bg-brand-purple hover:bg-purple-800 animate-subtle-pulse', action: 'waitlist' };
        return { content: 'Join Match', disabled: false, className: 'bg-brand-accent hover:bg-red-700', action: 'join' };
    };
    const buttonState = getButtonState();

    const handleAction = async () => {
        if (!currentUser) {
            addToast("You must be logged in to join a match.", "error");
            return;
        }
        try {
            if (buttonState.action === 'join') {
                await joinMatch(match.matchId);
            } else if (buttonState.action === 'waitlist') {
                await joinWaitlist(match.matchId);
            }
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
            else addToast('An unknown error occurred.', 'error');
        }
    };
    
    const participantDetails = match.players.map(uid => users.find(u => u.uid === uid));

    return (
         <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-gradient-to-br from-brand-secondary to-brand-primary rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-white/10 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-2xl font-bold text-white">{match.title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <main className="p-6 overflow-y-auto space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                        <div className="bg-brand-primary p-3 rounded-lg border border-white/10">
                            <p className="text-xs text-gray-400">Entry Fee</p>
                            <p className="font-bold text-lg text-yellow-400 flex items-center justify-center gap-1"><CoinIcon className="h-5 w-5"/>{match.costPerSlot === 0 ? 'Free' : match.costPerSlot}</p>
                        </div>
                         <div className="bg-brand-primary p-3 rounded-lg border border-white/10">
                            <p className="text-xs text-gray-400">Players</p>
                            <p className="font-bold text-lg text-brand-purple flex items-center justify-center gap-2"><UsersGroupIcon className="h-5 w-5"/>{match.playersCount} / {match.slots}</p>
                        </div>
                         <div className="bg-brand-primary p-3 rounded-lg border border-white/10">
                            <p className="text-xs text-gray-400">Starts In</p>
                            <p className="font-bold text-lg text-brand-green flex items-center justify-center gap-2"><ClockIcon className="h-5 w-5"/>{isRegistrationOpen ? timeLeft : 'In Progress'}</p>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2"><TrophyIcon className="h-6 w-6 text-yellow-400"/>Prize Distribution</h3>
                        <div className="bg-brand-primary/50 p-4 rounded-lg border border-white/10 max-h-48 overflow-y-auto">
                            <PrizeBreakdown match={match} />
                        </div>
                    </div>
                    
                    <div>
                        <h3 className="text-xl font-bold text-white mb-3">Enrolled Players ({participantDetails.length})</h3>
                        <div className="bg-brand-primary/50 p-4 rounded-lg border border-white/10 min-h-[72px]">
                            {participantDetails.filter(Boolean).length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {participantDetails.slice(0, 20).map((user) => ( user && <Avatar key={user.uid} user={user} size={10} /> ))}
                                    {match.playersCount > 20 && (
                                        <div className="h-10 w-10 rounded-full bg-brand-primary border-2 border-brand-secondary flex items-center justify-center font-bold text-white text-sm z-10">
                                            +{match.playersCount - 20}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="h-full w-full flex items-center justify-center">
                                    <span className="text-sm text-gray-500 italic">Be the first to join the battle!</span>
                                </div>
                            )}
                        </div>
                    </div>

                </main>
                <footer className="p-4 bg-black/20 border-t border-white/10">
                     <button 
                        onClick={handleAction}
                        disabled={buttonState.disabled}
                        className={`w-full py-3 px-4 text-white font-bold rounded-lg transition-all duration-300 text-lg ${buttonState.className} ${!buttonState.disabled && 'hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]'}`}
                    >
                        {buttonState.content}
                    </button>
                </footer>
            </div>
        </div>
    );
};


const MatchCard: React.FC<MatchCardProps> = ({ match }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [isRegistrationOpen, setIsRegistrationOpen] = useState(match.scheduledAt > Date.now());
    const [isRulesModalOpen, setRulesModalOpen] = useState(false);
    const [isDetailsModalOpen, setDetailsModalOpen] = useState(false);

    useEffect(() => {
        let timer: ReturnType<typeof setInterval>;
        const updateTimer = () => {
            const now = Date.now();
            const difference = match.scheduledAt - now;

            if (difference > 0) {
                setIsRegistrationOpen(true);
                const hours = Math.floor(difference / (1000 * 60 * 60));
                const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                
                setTimeLeft(
                    `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`
                );
            } else {
                setIsRegistrationOpen(false);
                setTimeLeft("In Progress");
                if (timer) clearInterval(timer);
            }
        };
        
        updateTimer();
        timer = setInterval(updateTimer, 1000 * 60); // Update every minute is enough

        return () => clearInterval(timer);
    }, [match.scheduledAt]);
    
    const progressPercentage = Math.min((match.playersCount / match.slots) * 100, 100);

    return (
        <>
            <div 
                onClick={() => setDetailsModalOpen(true)}
                className="bg-gradient-to-br from-brand-secondary to-brand-primary rounded-lg shadow-xl overflow-hidden border border-white/10 hover:border-brand-purple/50 transition-all duration-300 flex flex-col justify-between group hover:scale-105 cursor-pointer"
            >
                <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-bold text-white">{match.title}</h3>
                            <button 
                                onClick={(e) => { e.stopPropagation(); setRulesModalOpen(true); }} 
                                className="text-gray-400 hover:text-white" 
                                aria-label="Show match rules"
                            >
                                <InfoIcon className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex items-center bg-brand-primary/50 px-3 py-1 rounded-full text-yellow-400 border border-yellow-400/20">
                            <CoinIcon className="h-5 w-5 mr-1.5"/>
                            <span className="font-bold text-sm">{match.costPerSlot === 0 ? 'Free' : match.costPerSlot}</span>
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm text-gray-400 mb-2">
                        <div className="flex items-center">
                            <UsersGroupIcon className="h-4 w-4 mr-2 text-brand-purple"/>
                            <span>{match.playersCount} / {match.slots} Players</span>
                        </div>
                         <div className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-2 text-brand-green"/>
                            <span>{isRegistrationOpen ? `Starts in ${timeLeft}` : timeLeft}</span>
                        </div>
                    </div>
                    <div className="w-full bg-brand-primary rounded-full h-2.5 border border-white/10">
                        <div 
                            className="bg-gradient-to-r from-brand-purple to-brand-accent h-full rounded-full transition-all duration-500" 
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>

                    <div className="mt-4 min-h-[56px] flex items-center">
                        <span className="text-sm font-semibold text-white/80 bg-black/20 px-4 py-2 rounded-full border border-white/10 group-hover:bg-brand-accent group-hover:text-white transition-all">
                            View Details & Join
                        </span>
                    </div>
                </div>

                <div className="p-4 bg-black/20">
                     <p className="text-xs text-center text-gray-400">{match.description}</p>
                </div>
            </div>

            {isDetailsModalOpen && <MatchDetailsModal match={match} onClose={() => setDetailsModalOpen(false)} isRegistrationOpen={isRegistrationOpen} timeLeft={timeLeft} />}
            {isRulesModalOpen && <RulesModal matchType={match.type} onClose={() => setRulesModalOpen(false)} />}
        </>
    );
};

export default MatchCard;