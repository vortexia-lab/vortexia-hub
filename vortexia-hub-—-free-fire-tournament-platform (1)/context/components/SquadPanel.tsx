import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { User, Squad, MatchStatus, SquadMessage } from '../types';
import { UsersIcon, CopyIcon, CheckCircleIcon, CloseIcon, LogoutIcon, CoinIcon, PaperAirplaneIcon } from './Icons';

const JoinSquadModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { joinSquad, addToast } = useAppContext();
    const [squadCode, setSquadCode] = useState('');
    const [loading, setLoading] = useState(false);

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!squadCode.trim()) return;
        setLoading(true);
        try {
            await joinSquad(squadCode);
            onClose();
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-brand-secondary rounded-lg w-full max-w-sm border border-white/10" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Join a Squad</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <form onSubmit={handleJoin} className="p-6 space-y-4">
                    <input
                        type="text"
                        value={squadCode}
                        onChange={e => setSquadCode(e.target.value.toUpperCase())}
                        placeholder="ENTER SQUAD CODE"
                        className="w-full p-3 bg-brand-primary rounded-md border border-white/10 font-mono tracking-widest"
                    />
                    <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500">
                        {loading ? 'Joining...' : 'Join Squad'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const CreateSquadModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { createSquad, addToast } = useAppContext();
    const [squadName, setSquadName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!squadName.trim()) return;
        setLoading(true);
        try {
            await createSquad(squadName);
            onClose();
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-brand-secondary rounded-lg w-full max-w-sm border border-white/10" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Create a Squad</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <form onSubmit={handleCreate} className="p-6 space-y-4">
                     <input
                        type="text"
                        value={squadName}
                        onChange={e => setSquadName(e.target.value)}
                        placeholder="ENTER SQUAD NAME"
                        className="w-full p-3 bg-brand-primary rounded-md border border-white/10"
                    />
                    <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500">
                        {loading ? 'Creating...' : 'Create Squad'}
                    </button>
                </form>
            </div>
        </div>
    );
};


const SquadPanel: React.FC = () => {
    const { currentUser, squads, users, leaveSquad, addToast, matches, squadMessages, sendSquadMessage } = useAppContext();
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [newMessage, setNewMessage] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const squad = useMemo(() => {
        if (!currentUser?.squadId) return null;
        return squads.find(s => s.squadId === currentUser.squadId);
    }, [currentUser, squads]);

    const squadMembers = useMemo(() => {
        if (!squad) return [];
        return squad.memberUids.map(uid => users.find(u => u.uid === uid)).filter(Boolean) as User[];
    }, [squad, users]);

    const currentSquadMessages = useMemo(() => {
        if (!squad) return [];
        return squadMessages.filter(msg => msg.squadId === squad.squadId).sort((a,b) => a.timestamp - b.timestamp);
    }, [squadMessages, squad]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [currentSquadMessages]);


    const squadWinnings = useMemo(() => {
        if (!squad) return 0;

        const squadMemberUids = new Set(squad.memberUids);
        let totalWinnings = 0;
        
        const completedMatches = matches.filter(m => m.status === MatchStatus.COMPLETED && m.results);

        for (const match of completedMatches) {
            for (const result of match.results!) {
                if (result.payout > 0 && squadMemberUids.has(result.uid)) {
                    totalWinnings += result.payout;
                }
            }
        }
        return totalWinnings;
    }, [squad, matches]);

    const handleCopyCode = () => {
        if(!squad) return;
        navigator.clipboard.writeText(squad.squadCode);
        addToast('Squad code copied!', 'success');
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await sendSquadMessage(newMessage);
            setNewMessage('');
        } catch (error) {
             if (error instanceof Error) addToast(error.message, 'error');
        }
    };


    if (!currentUser) return null;

    if (!squad) {
        return (
            <>
                <div className="bg-brand-secondary p-8 rounded-lg text-center border border-white/10">
                    <UsersIcon className="h-16 w-16 mx-auto text-gray-500 mb-4" />
                    <h2 className="text-2xl font-bold text-white">You are not in a squad.</h2>
                    <p className="text-gray-400 mt-2 mb-6">Create a squad to team up with friends or join an existing one!</p>
                    <div className="flex justify-center gap-4">
                        <button onClick={() => setShowCreateModal(true)} className="bg-brand-accent text-white font-bold py-3 px-6 rounded-md hover:bg-red-700">Create a Squad</button>
                        <button onClick={() => setShowJoinModal(true)} className="bg-brand-purple text-white font-bold py-3 px-6 rounded-md hover:bg-purple-700">Join a Squad</button>
                    </div>
                </div>
                {showJoinModal && <JoinSquadModal onClose={() => setShowJoinModal(false)} />}
                {showCreateModal && <CreateSquadModal onClose={() => setShowCreateModal(false)} />}
            </>
        );
    }
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-brand-secondary p-6 rounded-lg border border-white/10">
                     <div className="flex flex-col sm:flex-row justify-between items-start mb-6 pb-6 border-b border-white/10">
                        <div>
                            <div className="flex items-baseline gap-3">
                                <h2 className="text-3xl font-bold text-white">{squad.name}</h2>
                            </div>
                             <div className="flex items-center gap-4 mt-2">
                                <p className="text-gray-400 text-sm">Squad Code:</p>
                                <div className="bg-brand-primary p-2 rounded-md border-2 border-dashed border-white/10 flex items-center gap-2">
                                    <span className="font-mono text-lg text-brand-green tracking-widest">{squad.squadCode}</span>
                                    <button onClick={handleCopyCode} className="text-gray-300 hover:text-white">
                                        {isCopied ? <CheckCircleIcon className="h-5 w-5 text-green-400" /> : <CopyIcon className="h-5 w-5" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button onClick={leaveSquad} className="mt-4 sm:mt-0 flex items-center gap-2 text-sm bg-red-800/50 text-red-300 font-semibold py-2 px-4 rounded-md hover:bg-red-800/80 transition-colors">
                            <LogoutIcon className="h-5 w-5" />
                            {currentUser.uid === squad.leaderUid ? 'Disband' : 'Leave'}
                        </button>
                    </div>
                    
                    <div className="flex items-center gap-2 text-yellow-400 bg-brand-primary/50 px-4 py-2 rounded-lg border border-yellow-400/20 w-fit mb-4">
                        <CoinIcon className="h-6 w-6" />
                        <span className="text-xl font-bold">{squadWinnings.toLocaleString()}</span>
                        <span className="text-sm text-gray-400">Total Winnings</span>
                    </div>

                    <h3 className="text-xl font-bold mb-4">Roster ({squadMembers.length}/5)</h3>
                     <div className="space-y-3">
                        {squadMembers.map(member => (
                            <div key={member.uid} className="bg-brand-primary p-3 rounded-lg flex items-center gap-3 border border-white/5">
                                <img src={member.avatarUrl} alt={member.username} className="h-10 w-10 rounded-full" />
                                <div>
                                    <p className="font-bold text-white">{member.username} {squad.leaderUid === member.uid && <span className="text-xs text-yellow-400">(Leader)</span>}</p>
                                    <p className="text-sm text-gray-400">{member.inGameName}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="lg:col-span-2 bg-brand-secondary p-6 rounded-lg border border-white/10 flex flex-col">
                <h3 className="text-2xl font-bold mb-4 pb-4 border-b border-white/10">Squad Chat</h3>
                <div ref={chatContainerRef} className="flex-grow space-y-4 overflow-y-auto pr-2 h-96 mb-4">
                    {currentSquadMessages.map(msg => (
                        <div key={msg.messageId} className={`flex items-end gap-2 ${msg.senderUid === currentUser.uid ? 'justify-end' : 'justify-start'}`}>
                            {msg.senderUid !== currentUser.uid && <img src={users.find(u=>u.uid === msg.senderUid)?.avatarUrl} className="h-8 w-8 rounded-full" />}
                            <div className={`max-w-xs md:max-w-md p-3 rounded-lg ${msg.senderUid === currentUser.uid ? 'bg-brand-purple text-white rounded-br-none' : 'bg-brand-primary text-gray-200 rounded-bl-none'}`}>
                                <p className="text-sm font-bold mb-1">{msg.senderUsername}</p>
                                <p className="text-sm">{msg.text}</p>
                                <p className="text-xs text-gray-400 mt-1 text-right">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                        </div>
                    ))}
                     {currentSquadMessages.length === 0 && <p className="text-gray-500 italic text-center pt-16">No messages yet. Say hi!</p>}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all"
                    />
                    <button type="submit" className="bg-brand-accent p-3 rounded-md text-white hover:bg-red-700">
                        <PaperAirplaneIcon className="h-6 w-6" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SquadPanel;