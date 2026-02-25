import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { motion } from 'framer-motion';
import { ShoppingBag, CreditCard, Box, QrCode as QrIcon } from 'lucide-react';
import QRCode from 'react-qr-code';

export const BlackMarket: React.FC = () => {
    const { wallet, inventory, blueprint, updateWallet, addToInventory, assembleDevice, missionComplete, teamId, marketState } = useGame();
    const [activeTab, setActiveTab] = useState<'buy' | 'mission' | 'inventory'>('buy');
    const [showId, setShowId] = useState(false);

    const inflation = marketState?.inflation || 1.0;

    // Dynamic Items for Sale
    const shopItems = [
        { id: 'cpu', name: 'CPU Core', basePrice: 150, icon: '🧩' },
        { id: 'ram', name: 'RAM Stick', basePrice: 80, icon: '💾' },
        { id: 'gpu', name: 'GPU Unit', basePrice: 300, icon: '🖥️' },
        { id: 'vpn', name: 'VPN Key', basePrice: 50, icon: '🔒' },
    ].map(item => ({ ...item, price: Math.floor(item.basePrice * inflation) }));

    const handleBuy = (item: typeof shopItems[0]) => {
        if (wallet >= item.price) {
            updateWallet(-item.price);
            addToInventory({ id: item.id, name: item.name, count: 1, icon: item.icon });
        } else {
            // Shake effect or error
            alert("INSUFFICIENT FUNDS");
        }
    };

    return (
        <div className="h-full bg-gray-900 text-white flex flex-col relative z-30">
            {/* Header */}
            <div className="pt-12 pb-4 px-4 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
                <h1 className="text-xl font-bold text-neon-green tracking-widest">BLACK MARKET</h1>
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowId(!showId)} className="text-neon-blue hover:text-white transition-colors">
                        <QrIcon size={24} />
                    </button>
                    <div className="flex items-center gap-2 text-yellow-400 font-mono text-lg border-l border-gray-600 pl-3">
                        <CreditCard size={18} />
                        <span>{wallet}</span>
                    </div>
                </div>
            </div>

            {/* ID Overlay */}
            {showId && (
                <div className="absolute inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-8 backdrop-blur-sm" onClick={() => setShowId(false)}>
                    {/* QR Code */}
                    <div className="bg-white p-2 rounded-lg shadow-2xl transform scale-110">
                        <div className="border-4 border-black p-1">
                            {teamId ? (
                                <QRCode
                                    value={teamId}
                                    size={200}
                                    fgColor="#000000"
                                    bgColor="#FFFFFF"
                                />
                            ) : (
                                <div className="w-[200px] h-[200px] bg-gray-200 flex items-center justify-center text-black font-bold">
                                    NO ID
                                </div>
                            )}
                        </div>
                    </div>
                    <h2 className="text-neon-blue text-2xl font-bold mt-6 tracking-widest">{teamId}</h2>
                    <p className="text-gray-400 mt-2 text-sm">Present to Administrator for transactions</p>
                    <div className="mt-8 text-gray-500 text-xs animate-pulse">Tap anywhere to close</div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-gray-700">
                <button
                    onClick={() => setActiveTab('buy')}
                    className={`flex-1 p-3 flex justify-center items-center gap-2 ${activeTab === 'buy' ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green' : 'text-gray-400'}`}
                >
                    <ShoppingBag size={18} /> BUY
                </button>
                <button
                    onClick={() => setActiveTab('mission')}
                    className={`flex-1 p-3 flex justify-center items-center gap-2 ${activeTab === 'mission' ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green' : 'text-gray-400'}`}
                >
                    <CreditCard size={18} /> MISSION
                </button>
                <button
                    onClick={() => setActiveTab('inventory')}
                    className={`flex-1 p-3 flex justify-center items-center gap-2 ${activeTab === 'inventory' ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green' : 'text-gray-400'}`}
                >
                    <Box size={18} /> STOCK
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {activeTab === 'buy' && (
                    <div className="flex flex-col gap-3">
                        {inflation > 1.0 && (
                            <div className="bg-red-900/40 border border-red-500 text-red-400 p-2 rounded text-xs font-bold animate-pulse text-center">
                                ⚠️ MARKET SURGE ACTIVE: PRICES x{inflation.toFixed(1)} ⚠️
                            </div>
                        )}
                        {inflation < 1.0 && (
                            <div className="bg-green-900/40 border border-green-500 text-green-400 p-2 rounded text-xs font-bold animate-pulse text-center">
                                ⏬ MARKET CRASH ACTIVE: PRICES x{inflation.toFixed(1)} ⏬
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            {shopItems.map(item => (
                                <motion.div
                                    key={item.id}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-gray-800 p-3 rounded-lg border border-gray-700 flex flex-col items-center gap-2"
                                >
                                    <div className="text-4xl">{item.icon}</div>
                                    <div className="font-bold text-sm tracking-wide">{item.name}</div>
                                    <div className="text-yellow-400 font-mono">{item.price} CR</div>
                                    <button
                                        onClick={() => handleBuy(item)}
                                        className="w-full mt-2 py-1 bg-neon-green text-black font-bold text-xs rounded hover:bg-green-400 transition-colors"
                                    >
                                        PURCHASE
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'mission' && (
                    <div className="space-y-4">
                        <div className="bg-gray-800 p-4 rounded-lg border border-neon-green/30">
                            <h2 className="text-neon-green font-bold mb-2 uppercase tracking-wider flex items-center gap-2">
                                <span className="text-xl">📜</span> Current Directive
                            </h2>
                            <p className="text-gray-300 text-sm mb-4">
                                Acquire the following components to complete your blueprint. Trade with other teams or purchase from the market.
                            </p>

                            <div className="space-y-2">
                                {blueprint && blueprint.length === 0 ? (
                                    <div className="text-center py-4 text-gray-500 italic">Computing Directive...</div>
                                ) : (
                                    blueprint && blueprint.map(req => {
                                        const owned = inventory.find(i => i.id === req.id)?.count || 0;
                                        const isComplete = owned >= req.count;
                                        return (
                                            <div key={req.id} className={`flex items-center justify-between p-3 rounded border ${isComplete ? 'bg-green-900/20 border-green-500/50' : 'bg-gray-700/50 border-gray-600'}`}>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl opacity-80">{req.icon || '📦'}</span>
                                                    <div>
                                                        <div className={`font-bold ${isComplete ? 'text-green-400' : 'text-white'}`}>{req.name}</div>
                                                        <div className="text-xs text-gray-400">{isComplete ? 'ACQUIRED' : 'MISSING'}</div>
                                                    </div>
                                                </div>
                                                <div className="font-mono">
                                                    <span className={isComplete ? 'text-green-400' : 'text-red-400'}>{owned}</span>
                                                    <span className="text-gray-500"> / {req.count}</span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* ASSEMBLE BUTTON / STATUS */}
                            <div className="mt-6">
                                {missionComplete ? (
                                    <div className="w-full py-4 bg-green-500 text-black font-bold text-center rounded animate-pulse shadow-[0_0_20px_rgba(34,197,94,0.6)]">
                                        MISSION COMPLETE // SYSTEM SECURE
                                    </div>
                                ) : (
                                    <button
                                        disabled={!blueprint || blueprint.length === 0 || !blueprint.every(req => (inventory.find(i => i.id === req.id)?.count || 0) >= req.count)}
                                        onClick={assembleDevice}
                                        className="w-full py-4 bg-neon-green/90 text-black font-bold uppercase tracking-widest rounded disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neon-green hover:shadow-[0_0_15px_rgba(57,255,20,0.4)] transition-all"
                                    >
                                        ASSEMBLE DEVICE
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="bg-yellow-900/20 p-3 rounded border border-yellow-700/30 text-xs text-yellow-500 flex items-start gap-2">
                            <span>⚠️</span>
                            <span>All trades must be verified at the Bank Desk. Unverified transactions are void.</span>
                        </div>
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="space-y-3">
                        {inventory.length === 0 ? (
                            <div className="text-center text-gray-500 mt-10">NO ITEMS ACQUIRED</div>
                        ) : (
                            inventory.map(item => (
                                <div key={item.id} className="bg-gray-800 p-3 rounded-lg border border-gray-700 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{item.icon}</span>
                                        <div>
                                            <div className="font-bold">{item.name}</div>
                                            <div className="text-xs text-gray-400">ID: {item.id.toUpperCase()}</div>
                                        </div>
                                    </div>
                                    <div className="bg-gray-700 px-3 py-1 rounded text-neon-green font-mono">
                                        x{item.count}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
