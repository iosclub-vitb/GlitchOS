import React from 'react';
import { useGame } from '../../context/GameContext';
import { Ghost, Skull, Zap } from 'lucide-react';

export const DarkWeb: React.FC = () => {
    const { wallet, updateWallet } = useGame();

    const dares = [
        { id: 1, name: 'ICE BREAKER', cost: 100, desc: 'Sing a song for 30s', icon: <Zap /> },
        { id: 2, name: 'SABOTAGE', cost: 250, desc: 'Freeze another team for 2m', icon: <Skull /> },
        { id: 3, name: 'REVIVAL', cost: 500, desc: 'Bring back an eliminated teammate', icon: <Ghost /> },
        { id: 4, name: 'INTEL', cost: 150, desc: 'Get a hint for current puzzle', icon: '🕵️' },
    ];

    const purchase = (cost: number, name: string) => {
        if (wallet >= cost) {
            if (confirm(`PURCHASE ${name} FOR ${cost} CR?`)) {
                updateWallet(-cost);
                alert("TRANSACTION COMPLETED. CHECK INVENTORY.");
            }
        } else {
            alert("INSUFFICIENT FUNDS. HACK MORE.");
        }
    };

    return (
        <div className="h-full bg-slate-900 text-slate-300 flex flex-col">
            <div className="p-4 border-b border-slate-700 bg-slate-800 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Ghost className="text-purple-400" />
                    <h1 className="font-bold text-lg text-purple-400 tracking-wider">DARK WEB</h1>
                </div>
                <div className="text-sm font-mono bg-black px-2 py-1 rounded border border-purple-500/30">
                    {wallet} CR
                </div>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto custom-scrollbar">
                <div className="bg-purple-900/20 border border-purple-500/30 p-3 rounded mb-4 text-xs">
                    WARNING: ALL TRANSACTIONS ARE FINAL. NO REFUNDS.
                </div>

                {dares.map((item) => (
                    <div key={item.id} className="bg-black/40 border border-slate-700 p-4 rounded-lg flex justify-between items-center group hover:border-purple-500 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-full text-purple-400 group-hover:text-purple-300 group-hover:bg-purple-900/50">
                                {item.icon}
                            </div>
                            <div>
                                <div className="font-bold text-white mb-1 group-hover:text-purple-200">{item.name}</div>
                                <div className="text-xs text-slate-500">{item.desc}</div>
                            </div>
                        </div>
                        <button
                            onClick={() => purchase(item.cost, item.name)}
                            className="flex flex-col items-center bg-slate-800 px-3 py-2 rounded hover:bg-purple-600 hover:text-white transition-all active:scale-95"
                        >
                            <span className="font-bold text-sm block">{item.cost}</span>
                            <span className="text-[10px]">BUY</span>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
