import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { CreditCard, Send, ArrowUpRight, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { ref, query, orderByChild, equalTo, onValue } from 'firebase/database';
import { db } from '../services/firebase';

interface Transaction {
    id: string;
    type: 'funds' | 'item';
    amount: number | string;
    status: 'pending' | 'approved' | 'rejected';
    timestamp: number;
}

export const Bank: React.FC = () => {
    const { wallet, teamId, submitRequest } = useGame();
    const [requestAmount, setRequestAmount] = useState('');
    const [history, setHistory] = useState<Transaction[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch Transaction History
    useEffect(() => {
        const requestsRef = ref(db, 'requests');
        const q = query(requestsRef, orderByChild('teamId'), equalTo(teamId));

        const unsubscribe = onValue(q, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                })).sort((a, b) => b.timestamp - a.timestamp); // Newest first
                setHistory(list);
            }
        });

        return () => unsubscribe();
    }, [teamId]);

    const handleRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!requestAmount || isNaN(Number(requestAmount))) return;

        setIsSubmitting(true);
        await submitRequest('funds', Number(requestAmount));
        setRequestAmount('');
        setIsSubmitting(false);
        // Show success logic if needed, but the list update is enough feedback
    };

    return (
        <div className="h-full bg-gray-900 text-white flex flex-col font-sans">
            {/* Header / Card */}
            <div className="p-6 bg-gradient-to-br from-blue-900 to-slate-900 rounded-b-3xl shadow-2xl relative overflow-hidden">
                {/* Abstract decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h1 className="text-blue-300 font-bold tracking-wider text-sm uppercase">NeoBank Prime</h1>
                            <div className="text-xs text-blue-400/70 font-mono mt-1">SECURE CONNECTION</div>
                        </div>
                        <CreditCard className="text-blue-400" />
                    </div>

                    <div className="mb-2 text-blue-200 text-sm">Total Balance</div>
                    <div className="text-5xl font-bold text-white tracking-tighter mb-4">
                        {wallet.toLocaleString()} <span className="text-xl text-blue-400">CR</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-300/50 font-mono">
                        <span>ID: {teamId}</span>
                        <span>•</span>
                        <span>Authorized</span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="p-6">
                <h2 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wide">Quick Actions</h2>

                <form onSubmit={handleRequest} className="bg-gray-800 p-4 rounded-2xl flex items-center gap-4 shadow-lg border border-gray-700/50">
                    <div className="bg-gray-700 p-3 rounded-full text-blue-400">
                        <ArrowUpRight size={24} />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs text-gray-400 mb-1">Request Funds</label>
                        <input
                            type="number"
                            placeholder="Amount (CR)"
                            value={requestAmount}
                            onChange={(e) => setRequestAmount(e.target.value)}
                            className="bg-transparent text-white font-bold text-lg w-full outline-none placeholder-gray-600"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={!requestAmount || isSubmitting}
                        className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {isSubmitting ? <RefreshCw className="animate-spin" size={20} /> : <Send size={20} />}
                    </button>
                </form>
            </div>

            {/* Transaction History */}
            <div className="flex-1 p-6 bg-gray-900 overflow-y-auto">
                <h2 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wide flex items-center gap-2">
                    <Clock size={14} /> Recent Requests
                </h2>

                <div className="space-y-4">
                    {history.length === 0 ? (
                        <div className="text-center text-gray-600 py-10 text-sm">No recent transactions</div>
                    ) : (
                        history.map(tx => (
                            <motion.div
                                key={tx.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center justify-between bg-gray-800/50 p-4 rounded-xl border border-gray-800"
                            >
                                <div className="flex items-center gap-3">
                                    {tx.status === 'approved' && <div className="text-green-500 bg-green-900/20 p-2 rounded-full"><CheckCircle size={18} /></div>}
                                    {tx.status === 'rejected' && <div className="text-red-500 bg-red-900/20 p-2 rounded-full"><XCircle size={18} /></div>}
                                    {tx.status === 'pending' && <div className="text-yellow-500 bg-yellow-900/20 p-2 rounded-full"><Clock size={18} /></div>}

                                    <div>
                                        <div className="font-bold text-sm text-gray-200">
                                            {tx.type === 'funds' ? 'Funds Request' : 'Item Request'}
                                        </div>
                                        <div className="text-xs text-gray-500 font-mono">
                                            {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>

                                <div className={`font-mono font-bold ${tx.status === 'rejected' ? 'text-gray-500 line-through' : 'text-white'}`}>
                                    +{tx.amount}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
