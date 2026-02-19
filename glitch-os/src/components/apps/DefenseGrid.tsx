import React, { useState, useEffect } from 'react';
import { useGame } from '../../context/GameContext';
import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export const DefenseGrid: React.FC = () => {
    const { phase } = useGame();
    const [isGameActive, setIsGameActive] = useState(false);

    useEffect(() => {
        if (phase >= 4) {
            setIsGameActive(true);
        }
    }, [phase]);

    if (!isGameActive) {
        return (
            <div className="h-full bg-black text-red-500 flex flex-col items-center justify-center p-6 text-center space-y-4">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                >
                    <Shield size={64} />
                </motion.div>
                <h2 className="text-2xl font-bold tracking-widest">SYSTEM LOCKED</h2>
                <p className="font-mono text-sm max-w-[200px]">
                    DEFENSE GRID REQUIREMENT: <br /> PHASE 4 ACCESS
                </p>
                <div className="w-full bg-gray-900 h-2 rounded overflow-hidden mt-4">
                    <div className="h-full bg-red-600 w-1/4 animate-pulse"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full bg-blue-900/20 text-blue-400 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Radar Scan Effect */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,255,0.1)_100%)] pointer-events-none"></div>
            <motion.div
                className="absolute w-[200%] h-[200%] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                style={{ top: '-50%', left: '-50%', transformOrigin: 'center' }}
            />

            <h1 className="text-3xl font-bold z-10 text-white drop-shadow-[0_0_10px_rgba(0,100,255,0.8)]">BINARY BLITZ</h1>
            <p className="z-10 text-sm mt-2">WAITING FOR SERVER...</p>

            <button className="mt-8 px-8 py-3 bg-blue-600 text-white font-bold rounded shadow-[0_0_15px_rgba(0,100,255,0.6)] hover:bg-blue-500 transition-all z-10">
                INITIATE PROTOCOL
            </button>
        </div>
    );
};
