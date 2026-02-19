import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, CreditCard, Box, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export const BlackMarket: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'inventory' | 'blueprints' | 'wallet'>('inventory');

    return (
        <div className="min-h-full bg-black text-white pb-20">
            {/* Header */}
            <div className="pt-6 px-4 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10 pb-4 border-b border-white/10">
                <button onClick={() => navigate('/')} className="p-2 rounded-full hover:bg-white/10">
                    <ChevronLeft className="text-neon-green" />
                </button>
                <h1 className="text-xl font-bold tracking-wider text-neon-green">BLACK_MARKET</h1>
                <div className="w-10"></div> {/* Spacer */}
            </div>

            {/* Tabs */}
            <div className="flex justify-around p-4 border-b border-white/5">
                <TabButton
                    active={activeTab === 'blueprints'}
                    onClick={() => setActiveTab('blueprints')}
                    icon={<Briefcase size={18} />}
                    label="Blueprints"
                />
                <TabButton
                    active={activeTab === 'inventory'}
                    onClick={() => setActiveTab('inventory')}
                    icon={<Box size={18} />}
                    label="Inventory"
                />
                <TabButton
                    active={activeTab === 'wallet'}
                    onClick={() => setActiveTab('wallet')}
                    icon={<CreditCard size={18} />}
                    label="Wallet"
                />
            </div>

            {/* Content */}
            <div className="p-4">
                {activeTab === 'blueprints' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        <h2 className="text-sm text-gray-400 uppercase tracking-widest mb-2">Active Objectives</h2>
                        <div className="bg-zinc-900 border border-neon-green/30 p-4 rounded-xl">
                            <h3 className="font-bold text-lg mb-1">Project: DOOMSDAY</h3>
                            <p className="text-xs text-gray-400 mb-3">Collect required components to unlock Phase 2.</p>
                            <div className="space-y-2">
                                <Requirement item="CPU Core" current={1} total={3} />
                                <Requirement item="Power Cell" current={0} total={1} />
                                <Requirement item="Cooling Unit" current={1} total={1} completed />
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'inventory' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-3">
                        <InventoryItem name="CPU Core" count={1} icon="🧩" />
                        <InventoryItem name="Coolant" count={1} icon="❄️" />
                        <InventoryItem name="Scrap" count={5} icon="🔩" />
                    </motion.div>
                )}

                {activeTab === 'wallet' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-10">
                        <div className="text-6xl font-mono text-neon-green mb-2">1,250</div>
                        <div className="text-sm text-gray-400 tracking-widest uppercase">Credits Available</div>

                        <button className="mt-8 w-full py-3 bg-neon-green text-black font-bold rounded-xl active:scale-95 transition-transform">
                            TRANSFER FUNDS
                        </button>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={clsx(
            "flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors",
            active ? "text-neon-green" : "text-gray-500 hover:text-gray-300"
        )}
    >
        {icon}
        <span className="text-[10px] font-medium uppercase">{label}</span>
    </button>
);

const Requirement: React.FC<{ item: string; current: number; total: number; completed?: boolean }> = ({ item, current, total, completed }) => (
    <div className="flex items-center justify-between bg-black/50 p-2 rounded border border-white/5">
        <div className="flex items-center gap-2">
            <div className={clsx("w-2 h-2 rounded-full", completed ? "bg-neon-green" : "bg-gray-600")}></div>
            <span className={clsx("text-sm", completed ? "text-gray-300 line-through" : "text-white")}>{item}</span>
        </div>
        <span className={clsx("text-xs font-mono", completed ? "text-neon-green" : "text-gray-500")}>
            {current}/{total}
        </span>
    </div>
);

const InventoryItem: React.FC<{ name: string; count: number; icon: string }> = ({ name, count, icon }) => (
    <div className="bg-zinc-900 aspect-square rounded-xl flex flex-col items-center justify-center border border-white/5 hover:border-white/20 transition-colors">
        <div className="text-3xl mb-1">{icon}</div>
        <div className="text-[10px] text-gray-400 uppercase text-center">{name}</div>
        <div className="text-xs font-mono text-neon-green mt-1">x{count}</div>
    </div>
);
