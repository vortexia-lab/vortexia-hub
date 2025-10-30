
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { User, Voucher, Match, SystemLog, MatchStatus, LogLevel, WithdrawalRequest, MatchType } from '../../types';
import MatchDetailsModal from './MatchDetailsModal';
import { UsersIcon, GamepadIcon, GiftIcon, DocumentTextIcon, SparklesIcon, BanknotesIcon, CloseIcon, TrophyIcon, CoinIcon } from '../../components/Icons';

type AdminTab = 'matches' | 'withdrawals' | 'users' | 'vouchers' | 'logs';

const TABS: { id: AdminTab, title: string, icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
    { id: 'matches', title: 'Matches', icon: GamepadIcon },
    { id: 'withdrawals', title: 'Withdrawals', icon: BanknotesIcon },
    { id: 'users', title: 'Users', icon: UsersIcon },
    { id: 'vouchers', title: 'Vouchers', icon: GiftIcon },
    { id: 'logs', title: 'Logs', icon: DocumentTextIcon },
];

const StatCard: React.FC<{ title: string, value: string | number, icon: React.FC<React.SVGProps<SVGSVGElement>>, color: { border: string, bg: string, text: string } }> = ({ title, value, icon: Icon, color }) => (
    <div className={`bg-brand-secondary p-5 rounded-lg border-l-4 ${color.border} flex items-center justify-between shadow-lg`}>
        <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color.bg}`}>
            <Icon className={`h-7 w-7 ${color.text}`} />
        </div>
    </div>
);

const StatusBadge: React.FC<{status: MatchStatus | WithdrawalRequest['status']}> = ({ status }) => {
    const styles: Record<string, string> = {
        [MatchStatus.OPEN]: 'bg-green-500/20 text-green-300 border-green-500/30',
        'pending': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
        [MatchStatus.IN_PROGRESS]: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        'approved': 'bg-green-500/20 text-green-300 border-green-500/30',
        [MatchStatus.COMPLETED]: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
        'declined': 'bg-red-500/20 text-red-300 border-red-500/30',
        [MatchStatus.CANCELLED]: 'bg-red-500/20 text-red-300 border-red-500/30',
    };
    return (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${styles[status]}`}>
            {status.replace('_', ' ').toUpperCase()}
        </span>
    );
};

const formatMatchTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateToCompare = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  let dayString = '';
  if (dateToCompare.getTime() === today.getTime()) {
    dayString = 'Today';
  } else if (dateToCompare.getTime() === tomorrow.getTime()) {
    dayString = 'Tomorrow';
  } else {
    dayString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const timeString = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  return `${dayString} at ${timeString}`;
};


const AdminPage: React.FC = () => {
    const { currentUser, users, matches, withdrawalRequests } = useAppContext();
    const [activeTab, setActiveTab] = useState<AdminTab>('matches');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

    const stats = [
        { title: 'Total Users', value: users.length -1, icon: UsersIcon, color: { border: 'border-blue-500', bg: 'bg-blue-500/20', text: 'text-blue-400' } },
        { title: 'Open Matches', value: matches.filter(m => m.status === 'open').length, icon: GamepadIcon, color: { border: 'border-green-500', bg: 'bg-green-500/20', text: 'text-green-400' } },
        { title: 'Pending Withdrawals', value: withdrawalRequests.filter(r => r.status === 'pending').length, icon: BanknotesIcon, color: { border: 'border-yellow-500', bg: 'bg-yellow-500/20', text: 'text-yellow-400' } },
    ];

    const handleOpenModal = (match: Match) => {
        setSelectedMatch(match);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedMatch(null);
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'users': return <UsersPanel />;
            case 'matches': return <MatchesPanel onOpenDetails={handleOpenModal} />;
            case 'vouchers': return <VouchersPanel />;
            case 'logs': return <LogsPanel />;
            case 'withdrawals': return <WithdrawalsPanel />;
            default: return null;
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-extrabold text-white">Admin Dashboard</h1>
                <p className="text-gray-400 mt-1">Welcome back, {currentUser?.username}. Manage the platform from here.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stats.map(stat => <StatCard key={stat.title} {...stat} />)}
            </div>
            
            <div>
                <div className="border-b border-white/10">
                    <div className="flex items-center -mb-px space-x-2 sm:space-x-6 overflow-x-auto">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-3 sm:px-4 py-3 font-semibold text-sm whitespace-nowrap border-b-2 transition-all ${
                                    activeTab === tab.id
                                        ? 'border-brand-accent text-white'
                                        : 'border-transparent text-gray-400 hover:text-white'
                                }`}
                            >
                                <tab.icon className="h-5 w-5" />
                                <span>{tab.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
                 <div className="mt-6 animate-fade-in">
                    {renderTabContent()}
                </div>
            </div>

            {isModalOpen && selectedMatch && (
                <MatchDetailsModal match={selectedMatch} onClose={handleCloseModal} />
            )}
        </div>
    );
};

const PanelWrapper: React.FC<{ title: string; children: React.ReactNode; controls?: React.ReactNode }> = ({ title, children, controls }) => (
    <div className="bg-brand-secondary p-6 rounded-lg border border-white/10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-4 border-b border-white/10 pb-4">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {controls}
        </div>
        {children}
    </div>
);


const UsersPanel = () => {
    const { users, adminAddDeductCoins } = useAppContext();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [amount, setAmount] = useState<number | string>('');
    const [reason, setReason] = useState("");

    const filteredUsers = useMemo(() => 
        users.filter(u => !u.isAdmin).filter(u => 
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.inGameUID.includes(searchTerm)
        ), [users, searchTerm]);

    const handleCoinAction = () => {
        const numericAmount = typeof amount === 'string' ? parseInt(amount) : amount;
        if (selectedUser && numericAmount !== 0 && reason) {
            adminAddDeductCoins(selectedUser.uid, numericAmount, reason);
            setSelectedUser(null);
            setAmount('');
            setReason("");
        }
    };
    
    return (
        <PanelWrapper 
            title="Manage Users" 
            controls={
                 <input 
                    type="text"
                    placeholder="Search by username, email, or UID..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full md:w-72 p-3 bg-brand-primary rounded-md border border-white/10"
                />
            }
        >
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-brand-primary/50 text-xs uppercase tracking-wider text-gray-400">
                        <tr>
                            <th className="p-4">User</th>
                            <th className="p-4">In-Game UID</th>
                            <th className="p-4">Coins</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <tr key={user.uid} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-4 flex items-center gap-3">
                                    <img src={user.avatarUrl} alt={user.username} className="h-9 w-9 rounded-full" />
                                    <div>
                                        <p className="font-semibold text-base">{user.username}</p>
                                        <p className="text-xs text-gray-400">{user.email}</p>
                                    </div>
                                </td>
                                <td className="p-4 font-mono">{user.inGameUID}</td>
                                <td className="p-4 font-bold text-yellow-400 text-base">{user.coins}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => setSelectedUser(user)} className="bg-brand-purple text-xs text-white py-1 px-3 rounded-md hover:bg-purple-700">Adjust Coins</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-brand-secondary p-6 rounded-lg w-full max-w-md border border-white/10">
                        <h3 className="text-xl font-bold mb-4">Adjust Coins for {selectedUser.username}</h3>
                        <p className="mb-4 text-gray-300">Current balance: <span className="text-yellow-400 font-bold">{selectedUser.coins}</span></p>
                        <input type="number" value={amount} onChange={e => setAmount(e.target.value === '' ? '' : parseInt(e.target.value))} placeholder="Amount (e.g., 100 or -50)" className="w-full p-2 mb-4 bg-brand-primary rounded border border-white/10" />
                        <input type="text" value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for adjustment" className="w-full p-2 mb-4 bg-brand-primary rounded border border-white/10" />
                        <div className="flex justify-end space-x-4">
                            <button onClick={() => setSelectedUser(null)} className="bg-gray-600 py-2 px-4 rounded-md">Cancel</button>
                            <button onClick={handleCoinAction} className="bg-brand-accent py-2 px-4 rounded-md">Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </PanelWrapper>
    );
};

const VouchersPanel = () => {
    const { vouchers, adminCreateVoucher } = useAppContext();
    const [amount, setAmount] = useState(100);
    const [theme, setTheme] = useState("General");
    const [creating, setCreating] = useState(false);
    
    const handleCreate = async () => {
        setCreating(true);
        await adminCreateVoucher(amount, theme);
        setCreating(false);
    };

    return (
        <PanelWrapper title="Manage Vouchers">
            <div className="flex flex-col lg:flex-row gap-4 items-end mb-6 bg-brand-primary/50 p-4 rounded-lg">
                <div className="w-full lg:w-auto lg:flex-grow">
                     <label className="text-xs text-gray-400">Coin Amount</label>
                     <input type="number" value={amount} onChange={e => setAmount(parseInt(e.target.value))} className="w-full p-2 mt-1 bg-brand-primary rounded border border-white/10" placeholder="Coin Amount" />
                </div>
                <div className="w-full lg:w-auto lg:flex-grow">
                    <label className="text-xs text-gray-400">Voucher Theme (for Gemini)</label>
                    <input type="text" value={theme} onChange={e => setTheme(e.target.value)} className="w-full p-2 mt-1 bg-brand-primary rounded border border-white/10" placeholder="e.g. EID2024" />
                </div>
                <button onClick={handleCreate} disabled={creating} className="w-full lg:w-auto flex-shrink-0 bg-brand-green text-brand-primary font-bold py-2 px-4 rounded-md hover:bg-teal-300 disabled:bg-gray-500">
                    {creating ? "Generating..." : "Create Voucher"}
                </button>
            </div>
             <table className="w-full text-left text-sm">
                <thead className="bg-brand-primary/50 text-xs uppercase tracking-wider text-gray-400">
                    <tr>
                        <th className="p-4">Code</th>
                        <th className="p-4">Coins</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Redeemed By</th>
                        <th className="p-4">Created</th>
                    </tr>
                </thead>
                <tbody>
                    {vouchers.map((v) => (
                        <tr key={v.code} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono text-brand-green">{v.code}</td>
                            <td className="p-4 text-yellow-400 font-semibold">{v.coins}</td>
                            <td className="p-4">{v.redeemedBy ? <span className="text-red-400">Redeemed</span> : <span className="text-green-400">Available</span>}</td>
                            <td className="p-4">{v.redeemedBy || 'N/A'}</td>
                            <td className="p-4 text-gray-400">{new Date(v.createdAt).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </PanelWrapper>
    );
};

const CreateMatchModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { adminCreateMatch, addToast } = useAppContext();
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        type: MatchType.TOURNAMENT,
        title: '',
        description: '',
        slots: 96,
        costPerSlot: 500,
        prize: '',
        date: '',
        time: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const { type, title, description, slots, costPerSlot, prize, date, time } = formData;
        if (!title || !description || !prize || !date || !time) {
            addToast("Please fill all fields.", "error");
            return;
        }

        const scheduledAt = new Date(`${date}T${time}`).getTime();
        if (isNaN(scheduledAt) || scheduledAt < Date.now()) {
            addToast("Please select a valid future date and time.", "error");
            return;
        }

        setLoading(true);
        try {
            await adminCreateMatch({
                type,
                title,
                description,
                slots: Number(slots),
                costPerSlot: Number(costPerSlot),
                prize,
                scheduledAt,
            });
            onClose();
        } catch (error) {
            if (error instanceof Error) addToast(error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-gradient-to-br from-brand-secondary to-brand-primary rounded-lg w-full max-w-2xl border border-white/10 shadow-2xl" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-white/10">
                    <h2 className="text-xl font-bold text-white">Create New Match</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white"><CloseIcon className="h-6 w-6" /></button>
                </header>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Match Type</label>
                        <select name="type" value={formData.type} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10">
                            <option value={MatchType.TOURNAMENT}>Tournament</option>
                            <option value={MatchType.BR_SURVIVAL}>BR Survival</option>
                            <option value={MatchType.BR_PERKILL}>BR Per-Kill</option>
                            <option value={MatchType.CS_SQUAD}>CS Squad</option>
                            <option value={MatchType.CS_DUO}>CS Duo</option>
                            <option value={MatchType.ONE_V_ONE}>1v1 Duel</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Slots</label>
                            <input type="number" name="slots" value={formData.slots} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Entry Fee</label>
                            <input type="number" name="costPerSlot" value={formData.costPerSlot} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Prize</label>
                            <input type="text" name="prize" value={formData.prize} onChange={handleChange} placeholder="e.g., 5000 Coin Pool" className="w-full p-3 bg-brand-primary rounded-md border border-white/10" required />
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Date</label>
                            <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" style={{colorScheme: 'dark'}} required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Time</label>
                            <input type="time" name="time" value={formData.time} onChange={handleChange} className="w-full p-3 bg-brand-primary rounded-md border border-white/10" style={{colorScheme: 'dark'}} required />
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end">
                        <button type="submit" disabled={loading} className="flex items-center justify-center bg-brand-accent text-white py-3 px-6 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                           <TrophyIcon className="h-5 w-5 mr-2" /> {loading ? 'Creating...' : 'Create Match'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const MatchesPanel: React.FC<{onOpenDetails: (match: Match) => void}> = ({ onOpenDetails }) => {
    const { matches } = useAppContext();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    
    return (
        <PanelWrapper 
            title="Manage Matches"
            controls={
                <button onClick={() => setCreateModalOpen(true)} className="bg-brand-accent text-white font-bold py-2 px-4 rounded-md hover:bg-red-700 transition-all">
                    + Create Match
                </button>
            }
        >
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-brand-primary/50 text-xs uppercase tracking-wider text-gray-400">
                        <tr>
                            <th className="p-4">Title & Type</th>
                            <th className="p-4">Players</th>
                            <th className="p-4">Scheduled At</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {matches.map((m) => (
                            <tr key={m.matchId} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-4">
                                    <p className="font-semibold text-base">{m.title}</p>
                                    <p className="text-xs text-gray-400">{m.type}</p>
                                </td>
                                <td className="p-4">{m.playersCount} / {m.slots}</td>
                                <td className="p-4 whitespace-nowrap">{formatMatchTime(m.scheduledAt)}</td>
                                <td className="p-4"><StatusBadge status={m.status} /></td>
                                <td className="p-4 space-x-2 text-right">
                                    <button 
                                        onClick={() => onOpenDetails(m)}
                                        className="text-xs bg-blue-600 py-1 px-3 rounded-md hover:bg-blue-500"
                                    >
                                        Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {isCreateModalOpen && <CreateMatchModal onClose={() => setCreateModalOpen(false)} />}
        </PanelWrapper>
    );
};

const WithdrawalsPanel = () => {
    const { withdrawalRequests, adminApproveWithdrawal, adminDeclineWithdrawal } = useAppContext();
    const [activeStatus, setActiveStatus] = useState<'pending' | 'approved' | 'declined'>('pending');
    const [declineReason, setDeclineReason] = useState('');
    const [requestToDecline, setRequestToDecline] = useState<WithdrawalRequest | null>(null);

    const filteredRequests = useMemo(() =>
        withdrawalRequests.filter(r => r.status === activeStatus).sort((a,b) => b.requestedAt - a.requestedAt),
    [withdrawalRequests, activeStatus]);
    
    const handleDeclineSubmit = () => {
        if (requestToDecline && declineReason) {
            adminDeclineWithdrawal(requestToDecline.requestId, declineReason);
            setRequestToDecline(null);
            setDeclineReason('');
        }
    };

    return (
        <PanelWrapper 
            title="Withdrawal Requests"
            controls={
                <div className="flex bg-brand-primary p-1 rounded-full">
                    {(['pending', 'approved', 'declined'] as const).map(status => (
                        <button key={status} onClick={() => setActiveStatus(status)} className={`px-4 py-1.5 text-sm font-semibold rounded-full capitalize transition-colors ${activeStatus === status ? 'bg-brand-accent text-white' : 'text-gray-300 hover:bg-white/5'}`}>
                            {status}
                        </button>
                    ))}
                </div>
            }
        >
             <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm">
                    <thead className="bg-brand-primary/50 text-xs uppercase tracking-wider text-gray-400">
                        <tr>
                            <th className="p-3">User</th>
                            <th className="p-3">Method & Account</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Status</th>
                            {activeStatus === 'pending' && <th className="p-3 text-right">Actions</th>}
                            {activeStatus === 'declined' && <th className="p-3">Decline Reason</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRequests.map((req) => (
                             <tr key={req.requestId} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                <td className="p-3 font-semibold">{req.username}</td>
                                <td className="p-3">
                                    <p className={`font-semibold ${req.method === 'Easypaisa' ? 'text-green-400' : 'text-red-400'}`}>{req.method}</p>
                                    <p className="text-xs text-gray-400">{req.accountName}</p>
                                    <p className="text-xs text-gray-400 font-mono">{req.accountNumber}</p>
                                </td>
                                <td className="p-3 font-bold text-yellow-400">{req.amount}</td>
                                <td className="p-3 text-gray-400 text-xs">{new Date(req.requestedAt).toLocaleString()}</td>
                                <td className="p-3"><StatusBadge status={req.status} /></td>
                                {activeStatus === 'pending' && (
                                    <td className="p-3 text-right space-x-2">
                                        <button onClick={() => adminApproveWithdrawal(req.requestId)} className="bg-green-600 hover:bg-green-500 text-white font-bold text-xs py-1 px-3 rounded">Approve</button>
                                        <button onClick={() => setRequestToDecline(req)} className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs py-1 px-3 rounded">Decline</button>
                                    </td>
                                )}
                                {activeStatus === 'declined' && <td className="p-3 text-xs text-red-300 italic">{req.declineReason}</td>}
                             </tr>
                        ))}
                    </tbody>
                 </table>
                 {filteredRequests.length === 0 && <p className="text-center text-gray-500 p-8">No {activeStatus} requests found.</p>}
             </div>
             {requestToDecline && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-brand-secondary p-6 rounded-lg w-full max-w-md border border-white/10">
                        <h3 className="text-xl font-bold mb-4">Decline Request for {requestToDecline.username}</h3>
                        <textarea value={declineReason} onChange={e => setDeclineReason(e.target.value)} placeholder="Reason for declining..." rows={3} className="w-full p-2 mb-4 bg-brand-primary rounded border border-white/10" />
                        <div className="flex justify-end space-x-4">
                            <button onClick={() => setRequestToDecline(null)} className="bg-gray-600 py-2 px-4 rounded-md">Cancel</button>
                            <button onClick={handleDeclineSubmit} className="bg-brand-accent py-2 px-4 rounded-md">Confirm Decline</button>
                        </div>
                    </div>
                </div>
            )}
        </PanelWrapper>
    );
};


const LogsPanel = () => {
    const { logs, adminSummarizeLogs } = useAppContext();
    const [summary, setSummary] = useState("");
    const [summarizing, setSummarizing] = useState(false);
    const [logLevelFilter, setLogLevelFilter] = useState<'all' | LogLevel>('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            if (logLevelFilter !== 'all' && log.level !== logLevelFilter) {
                return false;
            }
            if (startDate) {
                const start = new Date(startDate).setHours(0, 0, 0, 0);
                if (log.timestamp < start) return false;
            }
            if (endDate) {
                const end = new Date(endDate).setHours(23, 59, 59, 999);
                if (log.timestamp > end) return false;
            }
            return true;
        });
    }, [logs, logLevelFilter, startDate, endDate]);
    
    const handleSummarize = async () => {
        setSummarizing(true);
        setSummary("");
        const result = await adminSummarizeLogs(filteredLogs);
        setSummary(result);
        setSummarizing(false);
    };

    return (
        <PanelWrapper title="System Logs">
            <div className="bg-brand-primary/50 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end mb-4">
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">Log Level</label>
                        <select value={logLevelFilter} onChange={e => setLogLevelFilter(e.target.value as any)} className="w-full p-2 bg-brand-primary rounded border border-white/10 focus:ring-brand-accent focus:border-brand-accent">
                            <option value="all">All</option>
                            <option value="info">Info</option>
                            <option value="warning">Warning</option>
                            <option value="error">Error</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">Start Date</label>
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-1.5 bg-brand-primary rounded border border-white/10 focus:ring-brand-accent focus:border-brand-accent" style={{colorScheme: 'dark'}}/>
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 block mb-1">End Date</label>
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-1.5 bg-brand-primary rounded border border-white/10 focus:ring-brand-accent focus:border-brand-accent" style={{colorScheme: 'dark'}} />
                    </div>
                    <button onClick={handleSummarize} disabled={summarizing} className="w-full inline-flex items-center justify-center gap-2 bg-brand-purple hover:bg-purple-800 text-white font-bold py-2 px-4 rounded transition-colors disabled:bg-gray-600">
                        <SparklesIcon className="h-5 w-5" />
                        {summarizing ? "Summarizing..." : "Summarize"}
                    </button>
                </div>
            </div>

            {summary && <div className="bg-brand-primary p-4 rounded mb-4 whitespace-pre-wrap border border-purple-500/30 text-gray-300">{summary}</div>}
            <div className="max-h-96 overflow-y-auto font-mono text-xs bg-brand-primary p-4 rounded-lg border border-white/10">
                {filteredLogs.length > 0 ? filteredLogs.map(log => (
                    <p key={log.logId} className={`py-1 border-b border-gray-800/50 ${log.level === 'warning' ? 'text-yellow-400' : log.level === 'error' ? 'text-red-500' : 'text-gray-300'}`}>
                        <span className="text-gray-500 mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className="font-semibold mr-2">[{log.level.toUpperCase()}]:</span> 
                        {log.message}
                    </p>
                )) : (
                    <p className="text-center text-gray-500 py-4">No logs match the current filters.</p>
                )}
            </div>
        </PanelWrapper>
    );
};

export default AdminPage;