import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Group } from '../types';
import { UsersIcon, CloseIcon, LogoutIcon, CopyIcon, CheckCircleIcon } from '../components/Icons';

const JoinWithCodeModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { groups, joinGroup, addToast } = useAppContext();
    const [joinCode, setJoinCode] = useState('');
    const [loading, setLoading] = useState(false);

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();
        const code = joinCode.trim().toUpperCase();
        if (!code) return;
        
        const groupToJoin = groups.find(g => !g.isPublic && g.joinCode === code);
        if (!groupToJoin) {
            addToast("No private group found with that code.", "error");
            return;
        }

        setLoading(true);
        try {
            await joinGroup(groupToJoin.groupId, code);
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
                    <h2 className="text-xl font-bold text-white">Join Private Group</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <form onSubmit={handleJoin} className="p-6 space-y-4">
                    <input type="text" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} placeholder="ENTER JOIN CODE" className="w-full p-3 bg-brand-primary rounded-md border border-white/10 font-mono tracking-widest" />
                    <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500">
                        {loading ? 'Joining...' : 'Join Group'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const CreateGroupModal: React.FC<{ onClose: () => void, onCreated: (code?: string) => void }> = ({ onClose, onCreated }) => {
    const { createGroup, addToast } = useAppContext();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !description.trim()) {
            addToast("Name and description are required.", "error");
            return;
        }
        setLoading(true);
        try {
            const joinCode = await createGroup(name, description, isPublic);
            onCreated(joinCode);
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-brand-secondary rounded-lg w-full max-w-lg border border-white/10" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Create New Group</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <form onSubmit={handleCreate} className="p-6 space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Group Name" className="w-full p-3 bg-brand-primary rounded-md border border-white/10" />
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Group Description" rows={3} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" />
                    <div className="flex items-center gap-4">
                        <label className="text-gray-300">Group Type:</label>
                        <button type="button" onClick={() => setIsPublic(true)} className={`px-4 py-2 rounded-full text-sm font-semibold ${isPublic ? 'bg-brand-green text-black' : 'bg-brand-primary'}`}>Public</button>
                        <button type="button" onClick={() => setIsPublic(false)} className={`px-4 py-2 rounded-full text-sm font-semibold ${!isPublic ? 'bg-brand-purple text-white' : 'bg-brand-primary'}`}>Private</button>
                    </div>
                    <p className="text-xs text-gray-400">{isPublic ? 'Your group will be visible to everyone in the Discover section.' : 'Your group will be hidden and can only be joined with a unique code.'}</p>
                    <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500">
                        {loading ? 'Creating...' : 'Create Group'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const GroupCreatedModal: React.FC<{ code: string, onClose: () => void }> = ({ code, onClose }) => {
    const [isCopied, setIsCopied] = useState(false);
    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-brand-secondary rounded-lg w-full max-w-sm border border-white/10 text-center p-6" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold text-white mb-2">Private Group Created!</h2>
                <p className="text-gray-400 mb-4">Share this code with your friends so they can join:</p>
                <div className="bg-brand-primary p-3 rounded-md border-2 border-dashed border-white/10 flex items-center justify-between gap-2">
                    <span className="font-mono text-2xl text-brand-green tracking-widest">{code}</span>
                    <button onClick={() => { navigator.clipboard.writeText(code); setIsCopied(true); }} className="text-gray-300 hover:text-white">
                        {isCopied ? <CheckCircleIcon className="h-6 w-6 text-green-400" /> : <CopyIcon className="h-6 w-6" />}
                    </button>
                </div>
                <button onClick={onClose} className="mt-6 w-full bg-brand-accent text-white py-2 rounded-md font-bold hover:bg-red-700">Done</button>
            </div>
        </div>
    )
}

const GroupCard: React.FC<{ group: Group, isMember: boolean }> = ({ group, isMember }) => {
    const { joinGroup, leaveGroup, addToast, currentUser } = useAppContext();
    const isOwner = currentUser?.uid === group.ownerUid;

    const handleAction = async () => {
        try {
            if (isMember) {
                await leaveGroup(group.groupId);
            } else {
                await joinGroup(group.groupId);
            }
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        }
    };
    
    return (
        <div className="bg-brand-secondary rounded-lg p-5 flex flex-col border border-white/10 hover:border-brand-purple/50 transition-colors">
            <div className="flex items-start gap-4 mb-3">
                <img src={group.avatarUrl} alt={group.name} className="h-14 w-14 rounded-lg flex-shrink-0" />
                <div>
                    <h3 className="text-lg font-bold text-white">{group.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${group.isPublic ? 'bg-green-500/20 text-green-300' : 'bg-purple-500/20 text-purple-300'}`}>
                        {group.isPublic ? 'Public' : 'Private'}
                    </span>
                </div>
            </div>
            <p className="text-sm text-gray-400 flex-grow mb-4">{group.description}</p>
            <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <div className="flex items-center text-sm text-gray-300">
                    <UsersIcon className="h-5 w-5 mr-2" /> {group.memberUids.length} Member{group.memberUids.length !== 1 && 's'}
                </div>
                <button 
                    onClick={handleAction}
                    disabled={isMember && isOwner}
                    className={`px-4 py-1.5 rounded-md font-bold text-sm transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed
                    ${isMember ? 'bg-red-800/80 text-red-300 hover:bg-red-700/80' : 'bg-brand-accent text-white hover:bg-red-700'}`}
                >
                    {isMember ? <div className="flex items-center gap-1.5"><LogoutIcon className="h-4 w-4"/>Leave</div> : 'Join'}
                </button>
            </div>
        </div>
    );
};

const GroupsPage: React.FC = () => {
    const { currentUser, groups } = useAppContext();
    const [showCreate, setShowCreate] = useState(false);
    const [showJoin, setShowJoin] = useState(false);
    const [showCreated, setShowCreated] = useState<string | undefined>(undefined);


    const { myGroups, discoverGroups } = useMemo(() => {
        const myGroupIds = new Set(currentUser?.groupIds || []);
        return {
            myGroups: groups.filter(g => myGroupIds.has(g.groupId)),
            discoverGroups: groups.filter(g => g.isPublic && !myGroupIds.has(g.groupId)),
        };
    }, [currentUser, groups]);
    
    return (
        <div className="space-y-12">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-white">Groups</h1>
                    <p className="text-gray-400">Join communities, find teammates, and discuss strategies.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowCreate(true)} className="bg-brand-accent text-white font-bold py-2 px-4 rounded-md hover:bg-red-700">Create Group</button>
                    <button onClick={() => setShowJoin(true)} className="bg-brand-purple text-white font-bold py-2 px-4 rounded-md hover:bg-purple-700">Join with Code</button>
                </div>
            </div>

            <div>
                <h2 className="text-3xl font-bold text-white mb-6 border-l-4 border-brand-accent pl-4">My Groups</h2>
                {myGroups.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {myGroups.map(g => <GroupCard key={g.groupId} group={g} isMember={true} />)}
                    </div>
                ) : <p className="text-gray-500 italic">You haven't joined any groups yet.</p>}
            </div>

            <div>
                <h2 className="text-3xl font-bold text-white mb-6 border-l-4 border-brand-accent pl-4">Discover Public Groups</h2>
                {discoverGroups.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {discoverGroups.map(g => <GroupCard key={g.groupId} group={g} isMember={false} />)}
                    </div>
                ): <p className="text-gray-500 italic">No public groups to show right now.</p>}
            </div>
            
            {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} onCreated={(code) => { setShowCreate(false); if(code) setShowCreated(code); }} />}
            {showJoin && <JoinWithCodeModal onClose={() => setShowJoin(false)} />}
            {showCreated && <GroupCreatedModal code={showCreated} onClose={() => setShowCreated(undefined)} />}
        </div>
    );
};

export default GroupsPage;