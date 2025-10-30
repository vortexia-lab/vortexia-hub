import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Squad, MatchStatus, User } from '../types';
import { TrophyIcon, CoinIcon, GamepadIcon, WhatsAppIcon } from '../components/Icons';
import { ADMIN_WHATSAPP_NUMBER } from '../constants';

interface SquadLeaderboardEntry {
  squad: Squad;
  totalWinnings: number;
  rank: number;
  members: User[];
}

interface SoloLeaderboardEntry {
  user: User;
  totalWinnings: number;
  rank: number;
}

const RankIcon: React.FC<{ rank: number }> = ({ rank }) => {
    const rankColors: { [key: number]: string } = {
        1: 'text-yellow-400',
        2: 'text-gray-300',
        3: 'text-yellow-600',
    };
    if (rank <= 3) {
        return <TrophyIcon className={`h-8 w-8 ${rankColors[rank]}`} />;
    }
    return <span className="text-2xl font-bold text-gray-400">#{rank}</span>;
}

const LeaderboardPage: React.FC = () => {
    const { squads, users, matches } = useAppContext();
    const [activeTab, setActiveTab] = useState<'squad' | 'solo'>('squad');

    const squadLeaderboardData = useMemo((): SquadLeaderboardEntry[] => {
        const squadWinnings: { [squadId: string]: number } = {};
        const usersMap = new Map(users.map(u => [u.uid, u]));
        
        const completedMatches = matches.filter(m => m.status === MatchStatus.COMPLETED && m.results);

        for (const match of completedMatches) {
            for (const result of match.results!) {
                if (result.payout > 0) {
                    const user = usersMap.get(result.uid);
                    if (user && user.squadId) {
                        squadWinnings[user.squadId] = (squadWinnings[user.squadId] || 0) + result.payout;
                    }
                }
            }
        }

        const rankedSquads = Object.entries(squadWinnings)
            .map(([squadId, totalWinnings]) => {
                const squad = squads.find(s => s.squadId === squadId);
                if (!squad) return null;
                const members = squad.memberUids.map(uid => usersMap.get(uid)).filter(Boolean) as User[];
                return { squad, totalWinnings, members };
            })
            .filter(Boolean) as { squad: Squad; totalWinnings: number; members: User[] }[];
        
        rankedSquads.sort((a, b) => b.totalWinnings - a.totalWinnings);

        return rankedSquads.map((item, index) => ({
            ...item,
            rank: index + 1,
        }));

    }, [squads, users, matches]);

     const soloLeaderboardData = useMemo((): SoloLeaderboardEntry[] => {
        const userWinnings: { [uid: string]: number } = {};
        const completedMatches = matches.filter(m => m.status === MatchStatus.COMPLETED && m.results);

        for (const match of completedMatches) {
            for (const result of match.results!) {
                if (result.payout > 0) {
                    userWinnings[result.uid] = (userWinnings[result.uid] || 0) + result.payout;
                }
            }
        }

        const rankedUsers = Object.entries(userWinnings)
            .map(([uid, totalWinnings]) => {
                const user = users.find(u => u.uid === uid);
                // Exclude admin from solo leaderboard
                if (user && !user.isAdmin) {
                    return { user, totalWinnings };
                }
                return null;
            })
            .filter(Boolean) as { user: User; totalWinnings: number }[];

        rankedUsers.sort((a, b) => b.totalWinnings - a.totalWinnings);

        return rankedUsers.map((item, index) => ({
            ...item,
            rank: index + 1,
        }));
    }, [users, matches]);


    const getRankStyles = (rank: number): string => {
        switch (rank) {
            case 1:
                return 'border-yellow-400 bg-yellow-400/10 hover:shadow-[0_0_20px_rgba(252,211,77,0.3)]';
            case 2:
                return 'border-gray-400 bg-gray-400/10 hover:shadow-[0_0_20px_rgba(156,163,175,0.3)]';
            case 3:
                return 'border-yellow-600 bg-yellow-600/10 hover:shadow-[0_0_20px_rgba(202,138,4,0.3)]';
            default:
                return 'border-white/10 hover:border-brand-purple/50';
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3">Leaderboards</h1>
                <p className="text-lg text-gray-400 max-w-2xl mx-auto">See who is dominating the competition, both as a team and as a solo player.</p>
            </div>

            <div className="bg-brand-secondary p-6 rounded-lg border border-brand-purple/50 mb-8">
                <h2 className="text-2xl font-bold text-white mb-3 flex items-center gap-2"><TrophyIcon className="h-6 w-6 text-yellow-400" />Achievement Rewards</h2>
                <p className="text-gray-300 mb-4">Reach these milestones and contact an admin with a screenshot to claim your bonus coins!</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-brand-primary p-4 rounded-md border border-white/10">
                        <p className="font-bold text-lg">Solo Reward: <span className="text-green-400">150 Coins</span></p>
                        <p className="text-sm text-gray-400">Reach 10,000 total solo winnings.</p>
                    </div>
                    <div className="bg-brand-primary p-4 rounded-md border border-white/10">
                        <p className="font-bold text-lg">Squad Reward: <span className="text-purple-400">500 Coins</span></p>
                        <p className="text-sm text-gray-400">Reach 30,000 total squad winnings.</p>
                    </div>
                </div>
                <a 
                    href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER.replace('+', '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center justify-center gap-2 bg-green-500 text-white font-bold py-2 px-4 rounded-full hover:bg-green-600 transition-colors w-full md:w-auto"
                >
                    <WhatsAppIcon className="h-5 w-5" /> Contact Admin to Claim
                </a>
            </div>

            <div className="flex justify-center mb-6 bg-brand-primary p-1 rounded-full w-full max-w-sm mx-auto">
                <button
                    onClick={() => setActiveTab('squad')}
                    className={`w-1/2 py-2 font-bold rounded-full transition-all duration-300 ${activeTab === 'squad' ? 'bg-brand-accent text-white shadow' : 'text-gray-400'}`}
                >
                    Squads
                </button>
                <button
                    onClick={() => setActiveTab('solo')}
                    className={`w-1/2 py-2 font-bold rounded-full transition-all duration-300 ${activeTab === 'solo' ? 'bg-brand-accent text-white shadow' : 'text-gray-400'}`}
                >
                    Solo
                </button>
            </div>

            <div className="animate-fade-in">
                {activeTab === 'squad' && (
                    <>
                        {squadLeaderboardData.length > 0 ? (
                            <div className="space-y-4">
                                {squadLeaderboardData.map((entry) => (
                                    <div key={entry.squad.squadId} className={`bg-gradient-to-r from-brand-secondary to-brand-primary p-5 rounded-lg shadow-lg border flex items-center gap-4 transition-all duration-300 hover:scale-[1.02] ${getRankStyles(entry.rank)}`}>
                                        <div className="w-16 flex-shrink-0 flex items-center justify-center">
                                            <RankIcon rank={entry.rank} />
                                        </div>
                                        <div className="flex-grow">
                                            <h2 className="text-xl font-bold text-white">{entry.squad.name}</h2>
                                            <div className="flex items-center gap-2 mt-2">
                                                {entry.members.map(member => (
                                                    <img key={member.uid} src={member.avatarUrl} alt={member.username} title={member.username} className="h-8 w-8 rounded-full border-2 border-brand-primary" />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end text-right flex-shrink-0">
                                            <span className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
                                                <CoinIcon className="h-6 w-6" /> {entry.totalWinnings.toLocaleString()}
                                            </span>
                                            <span className="text-xs text-gray-400">Total Winnings</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center bg-brand-secondary p-12 rounded-lg border border-white/10">
                                <GamepadIcon className="h-16 w-16 mx-auto text-gray-500 mb-4" />
                                <h2 className="text-2xl font-bold text-white">Squad Leaderboard is Empty</h2>
                                <p className="text-gray-400 mt-2">No squad winnings have been recorded yet. Compete in matches to get on the leaderboard!</p>
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'solo' && (
                     <>
                        {soloLeaderboardData.length > 0 ? (
                            <div className="space-y-4">
                                {soloLeaderboardData.map((entry) => (
                                    <div key={entry.user.uid} className={`bg-gradient-to-r from-brand-secondary to-brand-primary p-5 rounded-lg shadow-lg border flex items-center gap-4 transition-all duration-300 hover:scale-[1.02] ${getRankStyles(entry.rank)}`}>
                                        <div className="w-16 flex-shrink-0 flex items-center justify-center">
                                            <RankIcon rank={entry.rank} />
                                        </div>
                                        <div className="flex-grow flex items-center gap-4">
                                            <img src={entry.user.avatarUrl} alt={entry.user.username} className="h-12 w-12 rounded-full border-2 border-brand-primary" />
                                            <div>
                                                <h2 className="text-xl font-bold text-white">{entry.user.username}</h2>
                                                <p className="text-sm text-gray-400">{entry.user.inGameName}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end text-right flex-shrink-0">
                                            <span className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
                                                <CoinIcon className="h-6 w-6" /> {entry.totalWinnings.toLocaleString()}
                                            </span>
                                            <span className="text-xs text-gray-400">Total Winnings</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center bg-brand-secondary p-12 rounded-lg border border-white/10">
                                <GamepadIcon className="h-16 w-16 mx-auto text-gray-500 mb-4" />
                                <h2 className="text-2xl font-bold text-white">Solo Leaderboard is Empty</h2>
                                <p className="text-gray-400 mt-2">No player winnings have been recorded yet. Compete in matches to climb the ranks!</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default LeaderboardPage;
