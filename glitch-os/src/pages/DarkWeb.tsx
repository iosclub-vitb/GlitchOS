import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Skull, Zap, Snowflake, ChevronLeft, Ticket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DarkWeb: React.FC = () => {
    const navigate = useNavigate();
    const [ticket, setTicket] = useState<{ item: string, code: string } | null>(null);

    const products = [
        { id: 'revival', name: 'Team Revival', price: '500 CR', icon: <Zap className="text-yellow-400" />, desc: 'Bring a fallen teammate back.' },
        { id: 'sabotage', name: 'Sabotage', price: '300 CR', icon: <Skull className="text-red-500" />, desc: 'Freeze an enemy team for 5 mins.' },
        { id: 'unfreeze', name: 'Unfreeze', price: '200 CR', icon: <Snowflake className="text-blue-400" />, desc: 'Remove sabotage status.' },
    ];

    const handleBuy = (item: string) => {
        setTicket({
            item,
            code: Math.random().toString(36).substring(7).toUpperCase()
        });
    };

    return (
        <div className="min-h-full bg-[#1a051d] text-purple-100 flex flex-col p-4 relative overflow-hidden">
            <div className="flex items-center mb-6 z-10 border-b border-purple-500/30 pb-2">
                <button onClick={() => navigate('/')} className="mr-2 hover:bg-purple-900/50 p-1 rounded">
                    <ChevronLeft />
                </button>
                <ShoppingCart className="mr-2 text-purple-400" size={20} />
                <h1 className="text-xl tracking-widest font-mono text-purple-400">DARK_WEB</h1>
            </div>

            {!ticket ? (
                <div className="space-y-4 overflow-y-auto">
                    {products.map(p => (
                        <div key={p.id} className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl backdrop-blur-sm">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2 font-bold text-lg text-white">
                                    {p.icon} {p.name}
                                </div>
                                <span className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded text-xs font-mono">{p.price}</span>
                            </div>
                            <p className="text-sm text-gray-400 mb-4">{p.desc}</p>
                            <button
                                onClick={() => handleBuy(p.name)}
                                className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-bold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all"
                            >
                                PURCHASE
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex-1 flex flex-col items-center justify-center"
                >
                    <div className="bg-white text-black p-6 rounded-lg shadow-2xl w-full max-w-xs relative overflow-hidden">
                        <div className="border-b-2 border-dashed border-gray-300 pb-4 mb-4">
                            <h2 className="text-2xl font-bold uppercase text-center mb-1">{ticket.item}</h2>
                            <div className="text-center text-xs text-gray-500">VALID ONE-TIME USE</div>
                        </div>

                        <div className="flex justify-center my-4">
                            <div className="bg-black text-white p-4 rounded font-mono text-xl tracking-widest">
                                {ticket.code}
                            </div>
                        </div>

                        <p className="text-center text-xs text-gray-500 mb-6">
                            Show this ticket to a Game Master to redeem.
                        </p>

                        <button
                            onClick={() => setTicket(null)}
                            className="w-full py-2 bg-gray-200 hover:bg-gray-300 rounded font-bold text-sm"
                        >
                            CLOSE
                        </button>

                        {/* Decor */}
                        <div className="absolute top-0 right-0 p-2 opacity-10">
                            <Ticket size={100} />
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};
