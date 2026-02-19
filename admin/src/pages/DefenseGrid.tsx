import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Activity, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


export const DefenseGrid: React.FC = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'LOCKED' | 'ACTIVE' | 'VICTORY' | 'FAILURE'>('ACTIVE'); // Default active for demo
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);

    // Game simulation
    useEffect(() => {
        if (status === 'ACTIVE') {
            const timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        setStatus('FAILURE');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [status]);

    return (
        <div className="min-h-full bg-blue-900/10 text-blue-100 flex flex-col p-4 relative overflow-hidden bg-black">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,50,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,50,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

            {/* Header */}
            <div className="flex items-center justify-between mb-6 z-10 border-b border-blue-500/30 pb-2">
                <div className="flex items-center">
                    <Shield className="mr-2 text-blue-400" size={20} />
                    <h1 className="text-xl tracking-widest font-mono text-blue-400">DEFENSE_GRID</h1>
                </div>
                <div className="font-mono text-2xl font-bold">{timeLeft}s</div>
            </div>

            {/* Main Game Area */}
            <div className="flex-1 flex flex-col items-center justify-center z-10">
                {status === 'LOCKED' && (
                    <div className="text-center opacity-50">
                        <Shield size={64} className="mx-auto mb-4" />
                        <h2 className="text-2xl font-mono">SYSTEM_LOCKED</h2>
                        <p>AWAITING PHASE 4...</p>
                    </div>
                )}

                {status === 'ACTIVE' && (
                    <div className="w-full max-w-xs">
                        <div className="text-center mb-4 font-mono text-sm tracking-widest text-blue-300">
                            BINARY FLUX: STABILIZE
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {Array.from({ length: 16 }).map((_, i) => (
                                <motion.button
                                    key={i}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setScore(s => s + 10)}
                                    className="aspect-square bg-blue-500/20 border border-blue-500/50 rounded flex items-center justify-center hover:bg-blue-500 hover:text-black transition-colors"
                                >
                                    {Math.random() > 0.5 ? '1' : '0'}
                                </motion.button>
                            ))}
                        </div>
                        <div className="mt-6 text-center">
                            <span className="text-xs uppercase text-gray-400">Current Integrity</span>
                            <div className="text-3xl font-mono font-bold text-blue-400">{score}%</div>
                        </div>
                    </div>
                )}

                {status === 'FAILURE' && (
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-center bg-red-900/20 p-6 rounded-xl border border-red-500/50"
                    >
                        <Activity size={48} className="mx-auto text-red-500 mb-2" />
                        <h2 className="text-2xl font-mono text-red-500 font-bold">SYSTEM FAILURE</h2>
                        <p className="text-sm mb-4">The firewall has been breached.</p>
                        <button
                            onClick={() => { setStatus('ACTIVE'); setTimeLeft(30); setScore(0); }}
                            className="flex items-center gap-2 mx-auto px-4 py-2 bg-red-500 text-black font-bold rounded hover:bg-red-400"
                        >
                            <RefreshCw size={16} /> REBOOT
                        </button>
                    </motion.div>
                )}
            </div>

            <button onClick={() => navigate('/')} className="mt-auto py-4 text-center text-sm text-gray-500 hover:text-white uppercase tracking-widest">
                Return to Dashboard
            </button>
        </div>
    );
};
