import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Unlock, MessageSquare, Activity, Coins, Box } from 'lucide-react';
import { ref, onValue, set } from 'firebase/database';
import { db } from '../services/firebase';

interface AdminTeam {
    id: string;
    wallet: number;
    inventory: any;
    status: 'active' | 'eliminated';
}

export const AdminDashboard: React.FC = () => {
    const { appStates, toggleApp, addNotification } = useGame();
    const [msgInput, setMsgInput] = useState('');
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [teams, setTeams] = useState<Record<string, AdminTeam>>({});
    const [requests, setRequests] = useState<any[]>([]);

    // Trade Validation State
    const [mode, setMode] = useState<'bank' | 'trade' | 'register'>('register');

    // Registration State
    const [regTeamName, setRegTeamName] = useState('');
    const [regEmail, setRegEmail] = useState('');

    // Fetch all teams
    useEffect(() => {
        const teamsRef = ref(db, 'teams');
        const unsubTeams = onValue(teamsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) setTeams(data);
        });

        // Fetch Requests
        const requestsRef = ref(db, 'requests');
        const unsubRequests = onValue(requestsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                })).filter(r => r.status === 'pending').reverse();
                setRequests(list);
            } else {
                setRequests([]);
            }
        });

        return () => {
            unsubTeams();
            unsubRequests();
        };
    }, []);

    const appsList = [
        { id: 'market', name: 'Black Market', icon: '💼' },
        { id: 'terminal', name: 'Terminal', icon: '📟' },
        { id: 'defense', name: 'Defense Grid', icon: '🛡️' },
        { id: 'darkweb', name: 'Dark Web', icon: '🛒' },
        { id: 'cam', name: 'Camera', icon: '�' },
        { id: 'bank', name: 'Bank Desk', icon: '🏦' },
    ];

    const handleSendNotification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!msgInput.trim()) return;
        addNotification(msgInput);
        setMsgInput('');
        alert('Notification Broadcasted');
    };

    const triggerMarketUpdate = (inflation: number, message: string) => {
        set(ref(db, 'system/market/inflation'), inflation);
        addNotification(message);
        alert('Market State Updated & Notification Sent');
    };

    const handleRequestAction = (req: any, action: 'approve' | 'reject') => {
        // 1. Update Request Status
        set(ref(db, `requests/${req.id}/status`), action === 'approve' ? 'approved' : 'rejected');

        // 2. If Approved, execute transaction
        if (action === 'approve') {
            if (req.type === 'funds') {
                const currentWallet = teams[req.teamId]?.wallet || 0;
                set(ref(db, `teams/${req.teamId}/wallet`), currentWallet + Number(req.amount));
            }
            // Add item logic if needed later
        }
    };

    const updateTeamWallet = (teamId: string, amount: number) => {
        const current = teams[teamId]?.wallet || 0;
        set(ref(db, `teams/${teamId}/wallet`), current + amount);
    };

    const updateTeamItem = (teamId: string, itemId: string, change: number, itemName: string, icon: string) => {
        const currentInv = teams[teamId]?.inventory || {};
        const currentCount = currentInv[itemId]?.count || 0;
        const newCount = Math.max(0, currentCount + change);

        set(ref(db, `teams/${teamId}/inventory/${itemId}`), {
            id: itemId,
            name: itemName,
            icon: icon,
            count: newCount
        });
    };

    const toggleElimination = (teamId: string) => {
        const currentStatus = teams[teamId]?.status || 'active';
        const newStatus = currentStatus === 'active' ? 'eliminated' : 'active';
        set(ref(db, `teams/${teamId}/status`), newStatus);
    };

    const seedMission = (teamId: string) => {
        const standardBlueprint = {
            cpu: { id: 'cpu', name: 'CPU Core', count: 3, icon: '🧩' },
            ram: { id: 'ram', name: 'RAM Stick', count: 2, icon: '💾' },
            fuel: { id: 'fuel', name: 'Power Cell', count: 1, icon: '🔋' }
        };
        set(ref(db, `teams/${teamId}/blueprint`), standardBlueprint);
        alert(`Mission Blueprint assigned to ${teamId}`);
    };

    const itemsList = [
        { id: 'cpu', name: 'CPU Core', icon: '🧩' },
        { id: 'ram', name: 'RAM Stick', icon: '💾' },
        { id: 'gpu', name: 'GPU Unit', icon: '🖥️' },
        { id: 'vpn', name: 'VPN Key', icon: '🔒' },
        { id: 'fuel', name: 'Power Cell', icon: '🔋' },
        { id: 'data', name: 'Data Chip', icon: '💿' },
        { id: 'key', name: 'Access Key', icon: '🔑' },
        { id: 'ai', name: 'AI Module', icon: '🧠' },
    ];



    // Bi-Directional Trade Validation State
    const [teamA, setTeamA] = useState<string | null>(null);
    const [teamB, setTeamB] = useState<string | null>(null);
    const [offerACash, setOfferACash] = useState(0);
    const [offerAItem, setOfferAItem] = useState<{ id: string, name: string, icon: string } | null>(null);
    const [offerBCash, setOfferBCash] = useState(0);
    const [offerBItem, setOfferBItem] = useState<{ id: string, name: string, icon: string } | null>(null);

    // ... existing useEffect ...

    // Execute Bi-Directional P2P Trade
    const executeTrade = () => {
        if (!teamA || !teamB) return alert("Select both teams.");
        if (teamA === teamB) return alert("Cannot trade with same team.");

        const aWallet = teams[teamA]?.wallet || 0;
        const bWallet = teams[teamB]?.wallet || 0;

        // 1. Validate Cash
        if (offerACash > 0 && aWallet < offerACash) return alert(`INSUFFICIENT FUNDS: ${teamA}`);
        if (offerBCash > 0 && bWallet < offerBCash) return alert(`INSUFFICIENT FUNDS: ${teamB}`);

        // 2. Validate Items
        if (offerAItem) {
            const count = teams[teamA]?.inventory?.[offerAItem.id]?.count || 0;
            if (count < 1) return alert(`${teamA} does not own ${offerAItem.name}`);
        }
        if (offerBItem) {
            const count = teams[teamB]?.inventory?.[offerBItem.id]?.count || 0;
            if (count < 1) return alert(`${teamB} does not own ${offerBItem.name}`);
        }

        // --- ALL CLEAR: EXECUTE TRADE ---

        // Transfer Cash A -> B
        if (offerACash > 0) {
            set(ref(db, `teams/${teamA}/wallet`), (teams[teamA]?.wallet || 0) - offerACash);
            set(ref(db, `teams/${teamB}/wallet`), (teams[teamB]?.wallet || 0) + offerACash);
        }
        // Transfer Cash B -> A
        if (offerBCash > 0) {
            // Need fresh values in case A->B also happened
            set(ref(db, `teams/${teamB}/wallet`), (teams[teamB]?.wallet || 0) - offerBCash + offerACash);
            set(ref(db, `teams/${teamA}/wallet`), (teams[teamA]?.wallet || 0) + offerBCash - offerACash);
        }

        // Transfer Item A -> B
        if (offerAItem) {
            const aInv = teams[teamA]?.inventory || {};
            set(ref(db, `teams/${teamA}/inventory/${offerAItem.id}`), { ...aInv[offerAItem.id], count: (aInv[offerAItem.id]?.count || 0) - 1 });

            const bInv = teams[teamB]?.inventory || {};
            set(ref(db, `teams/${teamB}/inventory/${offerAItem.id}`), { id: offerAItem.id, name: offerAItem.name, icon: offerAItem.icon, count: (bInv[offerAItem.id]?.count || 0) + 1 });
        }

        // Transfer Item B -> A
        if (offerBItem) {
            const bInv = teams[teamB]?.inventory || {};
            set(ref(db, `teams/${teamB}/inventory/${offerBItem.id}`), { ...bInv[offerBItem.id], count: (bInv[offerBItem.id]?.count || 0) - 1 });

            const aInv = teams[teamA]?.inventory || {};
            set(ref(db, `teams/${teamA}/inventory/${offerBItem.id}`), { id: offerBItem.id, name: offerBItem.name, icon: offerBItem.icon, count: (aInv[offerBItem.id]?.count || 0) + 1 });
        }

        alert("EXCHANGE EXECUTED SUCCESSFULLY");

        // Reset Terminal
        setOfferACash(0);
        setOfferAItem(null);
        setOfferBCash(0);
        setOfferBItem(null);
    };

    const handleRegisterTeam = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!regTeamName || !regEmail) return alert("Fill all fields");
        if (!regEmail.endsWith('@vitbhopal.ac.in')) return alert("Must use @vitbhopal.ac.in email");

        // Generate Team ID (slug)
        const teamId = regTeamName.toUpperCase().replace(/\s+/g, '_');
        const safeEmail = regEmail.replace(/\./g, ','); // Firebase keys can't contain '.'

        // 1. Add to Whitelist
        await set(ref(db, `whitelist/${safeEmail}`), {
            email: regEmail,
            teamId: teamId,
            teamName: regTeamName
        });

        // 2. Initialize Team Node
        await set(ref(db, `teams/${teamId}`), {
            id: teamId,
            name: regTeamName,
            leaderEmail: regEmail,
            wallet: 500, // Starting Cash
            status: 'active',
            inventory: {},
            blueprint: {},
            lastActive: Date.now()
        });

        alert(`REGISTERED: ${regTeamName} (${regEmail})`);
        setRegTeamName('');
        setRegEmail('');
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 font-mono">
            <header className="mb-8 flex items-center justify-between border-b border-gray-700 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-red-500 tracking-wider">GOD_MODE // ADMIN</h1>
                    <div className="text-gray-400 text-sm mt-1">System Control Dashboard</div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setMode('register')}
                        className={`px-4 py-2 rounded font-bold ${mode === 'register' ? 'bg-purple-500 text-white' : 'bg-gray-800 text-gray-400'}`}
                    >
                        REGISTRATION
                    </button>
                    <button
                        onClick={() => setMode('bank')}
                        className={`px-4 py-2 rounded font-bold ${mode === 'bank' ? 'bg-neon-green text-black' : 'bg-gray-800 text-gray-400'}`}
                    >
                        BANK DESK
                    </button>
                    <button
                        onClick={() => setMode('trade')}
                        className={`px-4 py-2 rounded font-bold ${mode === 'trade' ? 'bg-blue-500 text-white' : 'bg-gray-800 text-gray-400'}`}
                    >
                        TRADE TERMINAL
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* LEFT PANEL: MAIN INTERFACE (Bank or Trade) */}
                <section className="bg-gray-800 p-6 rounded-xl border border-gray-700 lg:col-span-2">

                    {mode === 'register' ? (
                        <>
                            <h2 className="flex items-center gap-2 text-2xl font-bold mb-6 text-purple-400 border-b border-gray-700 pb-2">
                                📝 REGISTRATION DESK
                            </h2>
                            <div className="bg-gray-900 p-8 rounded border border-gray-700 max-w-xl mx-auto">
                                <form onSubmit={handleRegisterTeam} className="space-y-6">
                                    <div>
                                        <label className="block text-gray-400 text-sm font-bold mb-2 uppercase">Team Name</label>
                                        <input
                                            type="text"
                                            value={regTeamName}
                                            onChange={(e) => setRegTeamName(e.target.value)}
                                            className="w-full bg-gray-800 border border-gray-600 rounded p-4 text-xl text-white focus:border-purple-500 outline-none"
                                            placeholder="e.g. ALPHA SQUAD"
                                        />
                                        <p className="text-gray-500 text-xs mt-1">Will be converted to ID: {regTeamName.toUpperCase().replace(/\s+/g, '_')}</p>
                                    </div>

                                    <div>
                                        <label className="block text-gray-400 text-sm font-bold mb-2 uppercase">Leader Email (@vitbhopal.ac.in)</label>
                                        <input
                                            type="email"
                                            value={regEmail}
                                            onChange={(e) => setRegEmail(e.target.value)}
                                            className="w-full bg-gray-800 border border-gray-600 rounded p-4 text-xl text-white focus:border-purple-500 outline-none"
                                            placeholder="leader@vitbhopal.ac.in"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded transition-colors text-lg shadow-lg"
                                    >
                                        REGISTER TEAM
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : mode === 'bank' ? (
                        <>
                            <h2 className="flex items-center gap-2 text-2xl font-bold mb-6 text-neon-blue border-b border-gray-700 pb-2">
                                🏦 BANK DESK // GOD MODE
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Team Selector */}
                                <div className="bg-gray-900 p-4 rounded border border-gray-700 max-h-[500px] overflow-y-auto">
                                    <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase">Select Squad</h3>
                                    <div className="space-y-2">
                                        {Object.entries(teams).map(([id, team]) => (
                                            <button
                                                key={id}
                                                onClick={() => setSelectedTeamId(id)}
                                                className={`w-full text-left p-3 rounded border transition-all ${selectedTeamId === id ? 'bg-blue-900/40 border-blue-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'}`}
                                            >
                                                <div className="font-bold text-sm">{id}</div>
                                                <div className="flex justify-between text-xs mt-1">
                                                    <span className={team.status === 'eliminated' ? 'text-red-500' : 'text-green-500'}>{team.status}</span>
                                                    <span>{team.wallet} CR</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="col-span-2 bg-gray-900 p-6 rounded border border-gray-700">
                                    {selectedTeamId ? (
                                        <>
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <h3 className="text-2xl font-bold text-white">{selectedTeamId}</h3>
                                                    <div className="flex gap-2 mt-2">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${teams[selectedTeamId]?.status === 'active' ? 'bg-green-900 text-green-100' : 'bg-red-900 text-red-100'}`}>
                                                            {teams[selectedTeamId]?.status?.toUpperCase()}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => toggleElimination(selectedTeamId)}
                                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-xs font-bold"
                                                >
                                                    {teams[selectedTeamId]?.status === 'eliminated' ? 'REVIVE TEAM' : 'ELIMINATE TEAM'}
                                                </button>
                                            </div>

                                            {/* Inventory Control */}
                                            <div className="mb-6">
                                                <h4 className="text-gray-400 text-sm mb-3 uppercase flex items-center gap-2"><Box size={16} /> Inventory Management</h4>
                                                <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                                                    {itemsList.map(item => {
                                                        const count = teams[selectedTeamId]?.inventory?.[item.id]?.count || 0;
                                                        return (
                                                            <div key={item.id} className="flex items-center justify-between bg-gray-800 p-2 rounded">
                                                                <div className="flex items-center gap-2">
                                                                    <span>{item.icon}</span>
                                                                    <span className="text-sm font-medium">{item.name}</span>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <button onClick={() => updateTeamItem(selectedTeamId, item.id, -1, item.name, item.icon)} className="w-6 h-6 bg-red-900/50 text-red-500 rounded flex items-center justify-center hover:bg-red-900">-</button>
                                                                    <span className="w-4 text-center font-mono">{count}</span>
                                                                    <button onClick={() => updateTeamItem(selectedTeamId, item.id, 1, item.name, item.icon)} className="w-6 h-6 bg-green-900/50 text-green-500 rounded flex items-center justify-center hover:bg-green-900">+</button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Wallet Control */}
                                            <div>
                                                <h4 className="text-gray-400 text-sm mb-3 uppercase flex items-center gap-2"><Coins size={16} /> Wallet Control</h4>
                                                <div className="flex items-center gap-4 bg-gray-800 p-3 rounded">
                                                    <div className="font-mono text-xl text-yellow-400">{teams[selectedTeamId].wallet} CR</div>
                                                    <div className="flex gap-2 ml-auto">
                                                        <button onClick={() => updateTeamWallet(selectedTeamId, -50)} className="px-3 py-1 bg-red-900/30 text-red-400 border border-red-900 rounded hover:bg-red-900/50">-50</button>
                                                        <button onClick={() => updateTeamWallet(selectedTeamId, 50)} className="px-3 py-1 bg-green-900/30 text-green-400 border border-green-900 rounded hover:bg-green-900/50">+50</button>
                                                        <button onClick={() => updateTeamWallet(selectedTeamId, 100)} className="px-3 py-1 bg-green-900/30 text-green-400 border border-green-900 rounded hover:bg-green-900/50">+100</button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Mission Control (Seed) */}
                                            <div className="mt-6 border-t border-gray-700 pt-4">
                                                <h4 className="text-gray-400 text-sm mb-3 uppercase flex items-center gap-2">📜 Mission Control</h4>
                                                <button
                                                    onClick={() => seedMission(selectedTeamId)}
                                                    className="w-full py-2 bg-purple-900/50 text-purple-400 border border-purple-900 rounded hover:bg-purple-900/80 flex justify-center items-center gap-2"
                                                >
                                                    Generate Standard Blueprint
                                                </button>
                                            </div>

                                        </>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                                            <div className="text-4xl mb-2">👈</div>
                                            <div>Select a Squad to Open Bank Desk</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2 className="flex items-center gap-2 text-2xl font-bold mb-6 text-blue-400 border-b border-gray-700 pb-2">
                                🔄 EXCHANGE TERMINAL // P2P
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

                                {/* TEAM A */}
                                <div className="md:col-span-2 bg-gray-900 p-5 rounded-xl border border-blue-900 shadow-lg relative">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 rounded-t-xl"></div>
                                    <h3 className="text-blue-400 font-bold mb-4 text-center tracking-wider">TEAM A</h3>

                                    <select
                                        className="w-full bg-gray-800 p-3 rounded text-white text-lg font-bold mb-6 text-center border border-gray-700 focus:border-blue-500 outline-none"
                                        onChange={(e) => setTeamA(e.target.value)}
                                        value={teamA || ''}
                                    >
                                        <option value="">-- SELECT TEAM --</option>
                                        {Object.keys(teams).map(id => <option key={id} value={id}>{id}</option>)}
                                    </select>

                                    {teamA && teams[teamA] && (
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-400">Current Balance:</span>
                                                <span className="font-mono text-yellow-400 font-bold">{teams[teamA].wallet} CR</span>
                                            </div>

                                            <div className="bg-gray-800 p-4 rounded border border-gray-700">
                                                <label className="block text-xs text-blue-400 font-bold mb-2 uppercase">Offers Cash</label>
                                                <input
                                                    type="number"
                                                    value={offerACash}
                                                    onChange={(e) => setOfferACash(Number(e.target.value))}
                                                    className="w-full bg-gray-900 p-2 rounded text-white text-center font-mono border border-gray-600 focus:border-blue-500 outline-none"
                                                    placeholder="0"
                                                    min="0"
                                                />
                                            </div>

                                            <div className="bg-gray-800 p-4 rounded border border-gray-700">
                                                <div className="flex justify-between items-center mb-2">
                                                    <label className="text-xs text-blue-400 font-bold uppercase">Offers Item</label>
                                                    {offerAItem && (
                                                        <span className={`text-xs ${teams[teamA]?.inventory?.[offerAItem.id]?.count > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                            Owns: {teams[teamA]?.inventory?.[offerAItem.id]?.count || 0}
                                                        </span>
                                                    )}
                                                </div>
                                                <select
                                                    className="w-full bg-gray-900 p-2 rounded text-white text-sm border border-gray-600 focus:border-blue-500 outline-none"
                                                    value={offerAItem?.id || ''}
                                                    onChange={(e) => {
                                                        const item = itemsList.find(i => i.id === e.target.value);
                                                        setOfferAItem(item || null);
                                                    }}
                                                >
                                                    <option value="">-- NONE --</option>
                                                    {itemsList.map(i => <option key={i.id} value={i.id}>{i.icon} {i.name}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* ACTION CENTER */}
                                <div className="flex flex-col items-center justify-center gap-6">
                                    <div className="text-4xl animate-pulse text-blue-500 hidden md:block">⟷</div>
                                    <div className="text-4xl animate-pulse text-blue-500 md:hidden">⇵</div>

                                    <button
                                        onClick={executeTrade}
                                        disabled={!teamA || !teamB || teamA === teamB || (offerACash === 0 && !offerAItem && offerBCash === 0 && !offerBItem)}
                                        className="w-full max-w-[120px] py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all"
                                    >
                                        EXECUTE
                                    </button>
                                </div>

                                {/* TEAM B */}
                                <div className="md:col-span-2 bg-gray-900 p-5 rounded-xl border border-purple-900 shadow-lg relative">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-purple-500 rounded-t-xl"></div>
                                    <h3 className="text-purple-400 font-bold mb-4 text-center tracking-wider">TEAM B</h3>

                                    <select
                                        className="w-full bg-gray-800 p-3 rounded text-white text-lg font-bold mb-6 text-center border border-gray-700 focus:border-purple-500 outline-none"
                                        onChange={(e) => setTeamB(e.target.value)}
                                        value={teamB || ''}
                                    >
                                        <option value="">-- SELECT TEAM --</option>
                                        {Object.keys(teams).map(id => <option key={id} value={id}>{id}</option>)}
                                    </select>

                                    {teamB && teams[teamB] && (
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-400">Current Balance:</span>
                                                <span className="font-mono text-yellow-400 font-bold">{teams[teamB].wallet} CR</span>
                                            </div>

                                            <div className="bg-gray-800 p-4 rounded border border-gray-700">
                                                <label className="block text-xs text-purple-400 font-bold mb-2 uppercase">Offers Cash</label>
                                                <input
                                                    type="number"
                                                    value={offerBCash}
                                                    onChange={(e) => setOfferBCash(Number(e.target.value))}
                                                    className="w-full bg-gray-900 p-2 rounded text-white text-center font-mono border border-gray-600 focus:border-purple-500 outline-none"
                                                    placeholder="0"
                                                    min="0"
                                                />
                                            </div>

                                            <div className="bg-gray-800 p-4 rounded border border-gray-700">
                                                <div className="flex justify-between items-center mb-2">
                                                    <label className="text-xs text-purple-400 font-bold uppercase">Offers Item</label>
                                                    {offerBItem && (
                                                        <span className={`text-xs ${teams[teamB]?.inventory?.[offerBItem.id]?.count > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                            Owns: {teams[teamB]?.inventory?.[offerBItem.id]?.count || 0}
                                                        </span>
                                                    )}
                                                </div>
                                                <select
                                                    className="w-full bg-gray-900 p-2 rounded text-white text-sm border border-gray-600 focus:border-purple-500 outline-none"
                                                    value={offerBItem?.id || ''}
                                                    onChange={(e) => {
                                                        const item = itemsList.find(i => i.id === e.target.value);
                                                        setOfferBItem(item || null);
                                                    }}
                                                >
                                                    <option value="">-- NONE --</option>
                                                    {itemsList.map(i => <option key={i.id} value={i.id}>{i.icon} {i.name}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </section>

                {/* 2. GAME CONTROLS (Right Panel) */}
                <div className="space-y-8">
                    {/* Pending Requests */}
                    <section className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                        <h2 className="flex items-center gap-2 text-xl font-bold mb-6 text-blue-400">
                            <Activity size={24} /> Pending Requests
                        </h2>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                            {requests.length === 0 ? (
                                <div className="text-center text-gray-500 text-sm py-4 italic">
                                    No pending requests.
                                </div>
                            ) : (
                                requests.map(req => (
                                    <div key={req.id} className="bg-gray-900 p-3 rounded border border-gray-700 flex justify-between items-center">
                                        <div>
                                            <div className="font-bold text-sm text-white">{req.teamId}</div>
                                            <div className="text-xs text-gray-400 flex gap-2">
                                                <span className="text-blue-400 capitalize">{req.type}</span>
                                                <span>•</span>
                                                <span className="font-mono text-white">{req.amount}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleRequestAction(req, 'reject')}
                                                className="p-2 bg-red-900/50 text-red-500 rounded hover:bg-red-900"
                                            >
                                                ✕
                                            </button>
                                            <button
                                                onClick={() => handleRequestAction(req, 'approve')}
                                                className="p-2 bg-green-900/50 text-green-500 rounded hover:bg-green-900"
                                            >
                                                ✓
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* App Access Control */}
                    <section className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                        <h2 className="flex items-center gap-2 text-xl font-bold mb-6 text-white">
                            <Unlock size={24} /> App Access Control
                        </h2>
                        <div className="space-y-3">
                            {appsList.map((app) => {
                                const isEnabled = appStates?.[app.id] ?? false;
                                return (
                                    <div key={app.id} className="w-full flex items-center justify-between p-4 rounded-lg border bg-gray-900 border-gray-700">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{app.icon}</span>
                                            <span className="font-bold text-gray-300">{app.name}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => toggleApp(app.id, true)}
                                                className={`px-4 py-2 rounded text-xs font-bold transition-all ${isEnabled ? 'bg-green-600 text-white shadow-[0_0_10px_rgba(22,163,74,0.5)]' : 'bg-gray-800 text-gray-500 hover:bg-gray-700 hover:text-white'}`}
                                            >
                                                ENABLE
                                            </button>
                                            <button
                                                onClick={() => toggleApp(app.id, false)}
                                                className={`px-4 py-2 rounded text-xs font-bold transition-all ${!isEnabled ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'bg-gray-800 text-gray-500 hover:bg-gray-700 hover:text-white'}`}
                                            >
                                                DISABLE
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Notifications */}
                    <section className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                        <h2 className="flex items-center gap-2 text-xl font-bold mb-6 text-yellow-400">
                            <MessageSquare size={24} /> Broadcast System
                        </h2>

                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <button onClick={() => triggerMarketUpdate(0.5, '📉 MARKET CRASH: PRICES DROPPING 50%')} className="p-2 bg-red-900/50 border border-red-700 rounded text-xs text-red-400 hover:bg-red-900">📉 MARKET CRASH</button>
                            <button onClick={() => triggerMarketUpdate(2.0, '🚀 BULL RUN: PRICES SURGING 200%')} className="p-2 bg-green-900/50 border border-green-700 rounded text-xs text-green-400 hover:bg-green-900">📈 BULL RUN</button>
                            <button onClick={() => triggerMarketUpdate(1.0, '⚖️ MARKET STABILIZED: Prices return to normal.')} className="col-span-2 p-2 bg-gray-900/50 border border-gray-700 rounded text-xs text-gray-400 hover:bg-gray-800">⚖️ NORMALIZE MARKET</button>

                            <button onClick={() => addNotification('👮 SECURITY ALERT: LAW ENFORCEMENT RAID DETECTED. ALL TRADES SUSPENDED.')} className="p-2 bg-blue-900/50 border border-blue-700 rounded text-xs text-blue-400 hover:bg-blue-900">🚓 POLICE RAID</button>
                            <button onClick={() => addNotification('🎁 SUPPLY DROP: EMERGENCY FUNDING/CRATES DELIVERED')} className="p-2 bg-purple-900/50 border border-purple-700 rounded text-xs text-purple-400 hover:bg-purple-900">🎁 SUPPLY DROP</button>
                        </div>

                        <form onSubmit={handleSendNotification} className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase text-gray-400 mb-1">Message Content</label>
                                <textarea
                                    value={msgInput}
                                    onChange={(e) => setMsgInput(e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-white focus:border-yellow-400 outline-none h-24 resize-none"
                                    placeholder="WARNING: Market crash imminent..."
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-3 rounded transition-colors flex items-center justify-center gap-2"
                            >
                                <Activity size={18} /> SEND ALERT
                            </button>
                        </form>
                    </section>
                </div>

            </div>
        </div >
    );
};
