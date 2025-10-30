import React, { useState, useMemo } from 'react';
import { Match, MatchType, MatchStatus, User } from '../../types';
import { useAppContext, PlayerResultInput } from '../../context/AppContext';
import { CloseIcon, TrophyIcon, KeyIcon, PaperAirplaneIcon } from '../../components/Icons';

interface MatchDetailsModalProps {
  match: Match;
  onClose: () => void;
}

const SendRoomDetailsForm: React.FC<{ match: Match }> = ({ match }) => {
    const { adminSendRoomDetails, addToast } = useAppContext();
    const [roomId, setRoomId] = useState(match.roomId || '');
    const [roomPassword, setRoomPassword] = useState(match.roomPassword || '');
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!roomId.trim() || !roomPassword.trim()) {
            addToast('Room ID and Password cannot be empty.', 'error');
            return;
        }
        setSending(true);
        try {
            await adminSendRoomDetails(match.matchId, roomId, roomPassword);
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setSending(false);
        }
    };

    const hasSentDetails = match.roomId && match.roomPassword;

    return (
        <div className="bg-brand-primary/50 p-4 rounded-lg border border-brand-purple/30 mb-6">
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <KeyIcon className="h-6 w-6 text-brand-purple" />
                Room Credentials
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-1">
                    <label className="text-xs text-gray-400 block mb-1">Room ID</label>
                    <input type="text" value={roomId} onChange={e => setRoomId(e.target.value)} className="w-full p-2 bg-brand-primary rounded border border-white/10" />
                </div>
                <div className="sm:col-span-1">
                    <label className="text-xs text-gray-400 block mb-1">Room Password</label>
                    <input type="text" value={roomPassword} onChange={e => setRoomPassword(e.target.value)} className="w-full p-2 bg-brand-primary rounded border border-white/10" />
                </div>
                <button type="submit" disabled={sending} className="w-full flex items-center justify-center gap-2 bg-brand-purple text-white py-2 rounded-md font-bold hover:bg-purple-700 disabled:bg-gray-500">
                    <PaperAirplaneIcon className="h-5 w-5" />
                    {sending ? 'Sending...' : hasSentDetails ? 'Resend Details' : 'Send to Players'}
                </button>
            </form>
        </div>
    );
};


const MatchDetailsModal: React.FC<MatchDetailsModalProps> = ({ match, onClose }) => {
    const { users, adminSubmitMatchResults, addToast } = useAppContext();
    const [loading, setLoading] = useState(false);

    const participants = useMemo(() => 
        match.players.map(uid => users.find(u => u.uid === uid)).filter(Boolean) as User[],
        [match.players, users]
    );

    const isResultEntry = match.status !== MatchStatus.COMPLETED && match.status !== MatchStatus.CANCELLED;
    const canSendDetails = match.status === MatchStatus.OPEN || match.status === MatchStatus.IN_PROGRESS;

    const handleSubmit = async (results: PlayerResultInput[], winners?: string[]) => {
        setLoading(true);
        try {
            await adminSubmitMatchResults(match.matchId, results, winners);
            onClose();
        } catch(error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };
    
    const renderResultForm = () => {
        if (loading) {
            return <div className="text-center p-8 text-white">Distributing prizes...</div>;
        }
        if (!isResultEntry) {
            return <p className="text-center text-gray-400 p-8">This match is already completed or cancelled. No further actions can be taken.</p>;
        }
        switch (match.type) {
            case MatchType.BR_SURVIVAL:
            case MatchType.BR_PERKILL:
                return <BRResultsForm participants={participants} matchType={match.type} onSubmit={handleSubmit} />;
            case MatchType.CS_DUO:
            case MatchType.CS_SQUAD:
            case MatchType.ONE_V_ONE:
                 return <WinnerSelectionForm participants={participants} matchType={match.type} onSubmit={handleSubmit} />;
            default:
                return <p className="text-gray-400 p-8">Result entry for this match type is not supported yet.</p>;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-brand-secondary to-brand-primary rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col border border-white/10 shadow-2xl">
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <div>
                        <h2 className="text-2xl font-bold text-white">{match.title}</h2>
                        <p className="text-sm text-gray-400">Match Management</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </header>
                <main className="p-6 overflow-y-auto">
                    {canSendDetails && <SendRoomDetailsForm match={match} />}
                    {renderResultForm()}
                </main>
            </div>
        </div>
    );
};

const BRResultsForm: React.FC<{ participants: User[], matchType: MatchType, onSubmit: (results: PlayerResultInput[]) => void }> = ({ participants, matchType, onSubmit }) => {
    const { addToast } = useAppContext();
    const [results, setResults] = useState<Record<string, { rank: string, kills: string }>>(
        Object.fromEntries(participants.map(p => [p.uid, { rank: '', kills: '' }]))
    );

    const handleInputChange = (uid: string, field: 'rank' | 'kills', value: string) => {
        setResults(prev => ({
            ...prev,
            [uid]: { ...prev[uid], [field]: value.replace(/[^0-9]/g, '') }
        }));
    };

    const handleFormSubmit = () => {
        const finalResults = Object.entries(results).map(([uid, data]) => ({
            uid,
            rank: parseInt(data.rank) || 0,
            kills: parseInt(data.kills) || 0,
        }));
        // Basic validation
        if (finalResults.some(r => r.rank === 0)) {
            addToast("All players must have a rank.", "error");
            return;
        }
        onSubmit(finalResults);
    };

    return (
        <div>
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <TrophyIcon className="h-6 w-6 text-yellow-400"/>
                Result Submission
            </h3>
            <div className="max-h-96 overflow-y-auto border border-white/10 rounded-lg">
                <table className="w-full text-left text-sm">
                    <thead className="bg-black/20 sticky top-0">
                        <tr>
                            <th className="p-2">Player</th>
                            <th className="p-2">In-Game UID</th>
                            <th className="p-2 w-24">Rank</th>
                            {matchType === MatchType.BR_PERKILL && <th className="p-2 w-24">Kills</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {participants.map(p => (
                            <tr key={p.uid} className="border-b border-white/10 last:border-b-0">
                                <td className="p-2">
                                    <p className="font-semibold">{p.username}</p>
                                    <p className="text-xs text-gray-400">{p.inGameName}</p>
                                </td>
                                <td className="p-2 font-mono">{p.inGameUID}</td>
                                <td className="p-2">
                                    <input type="text" value={results[p.uid].rank} onChange={e => handleInputChange(p.uid, 'rank', e.target.value)} className="w-full p-1 bg-brand-primary rounded border border-white/10" />
                                </td>
                                {matchType === MatchType.BR_PERKILL && <td className="p-2">
                                    <input type="text" value={results[p.uid].kills} onChange={e => handleInputChange(p.uid, 'kills', e.target.value)} className="w-full p-1 bg-brand-primary rounded border border-white/10" />
                                </td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <button onClick={handleFormSubmit} className="w-full mt-6 bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 flex items-center justify-center transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                <TrophyIcon className="h-5 w-5 mr-2" /> Distribute Prizes
            </button>
        </div>
    );
};

const WinnerSelectionForm: React.FC<{ participants: User[], matchType: MatchType, onSubmit: (results: PlayerResultInput[], winners: string[]) => void }> = ({ participants, matchType, onSubmit }) => {
    const [winners, setWinners] = useState<Set<string>>(new Set());
    const maxWinners = matchType === MatchType.ONE_V_ONE ? 1 : matchType === MatchType.CS_DUO ? 2 : 4;

    const toggleWinner = (uid: string) => {
        setWinners(prev => {
            const newWinners = new Set(prev);
            if (newWinners.has(uid)) {
                newWinners.delete(uid);
            } else {
                if (newWinners.size < maxWinners) {
                    newWinners.add(uid);
                }
            }
            return newWinners;
        });
    };

    const handleFormSubmit = () => {
        const winnerUids = Array.from(winners);
        const finalResults = participants.map(p => ({
            uid: p.uid,
            rank: winnerUids.includes(p.uid) ? 1 : 2,
            kills: 0,
        }));
        onSubmit(finalResults, winnerUids);
    };

    return (
        <div>
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <TrophyIcon className="h-6 w-6 text-yellow-400"/>
                Result Submission
            </h3>
            <p className="mb-4 text-gray-300">Select the winner(s) for this match. (Max: {maxWinners})</p>
            <div className="grid grid-cols-2 gap-4">
                {participants.map(p => (
                    <button 
                        key={p.uid} 
                        onClick={() => toggleWinner(p.uid)}
                        className={`p-4 rounded-lg text-left transition-all border ${winners.has(p.uid) ? 'bg-brand-green/80 text-brand-primary ring-2 ring-white border-transparent' : 'bg-brand-primary hover:bg-white/5 border-white/10'}`}
                    >
                        <p className="font-bold">{p.inGameName}</p>
                        <p className="text-sm text-gray-400">{p.username}</p>
                        <p className="text-xs font-mono">{p.inGameUID}</p>
                    </button>
                ))}
            </div>
            <button onClick={handleFormSubmit} disabled={winners.size === 0} className="w-full mt-6 bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 flex items-center justify-center disabled:bg-gray-600 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                <TrophyIcon className="h-5 w-5 mr-2" /> Distribute Prizes
            </button>
        </div>
    );
}

export default MatchDetailsModal;