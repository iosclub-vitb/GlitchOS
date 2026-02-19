import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Flashlight, Camera } from 'lucide-react';
import { useGame } from '../../context/GameContext';

interface LockScreenProps {
    onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
    const { login, teamId } = useGame();
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleSwipe = async () => {
        if (teamId) {
            onUnlock();
        } else {
            await login();
            // We rely on the user swiping again or a useEffect to unlock?
            // Actually, if login succeeds, teamId will update.
        }
    };

    // Auto-unlock if teamId becomes available after a login attempt while on this screen
    useEffect(() => {
        if (teamId) {
            // onUnlock(); // Optional: Auto-dismiss lockscreen on login?
            // iOS doesn't auto-dismiss, but for this event app it might be smoother. 
            // Let's let the user swipe again or just auto-unlock.
            // Let's stick to manual swipe to unlock after login for now to avoid jumpiness, 
            // OR auto-unlock if the user just swiped.
        }
    }, [teamId]);

    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };

    return (
        <motion.div
            className="absolute inset-0 z-50 flex flex-col items-center justify-between pb-8 pt-16 text-center overflow-hidden"
            initial={{ backdropFilter: 'blur(0px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(20px)', transition: { duration: 0.5 } }}
            drag="y"
            dragConstraints={{ top: -200, bottom: 0 }}
            onDragEnd={(_, info) => {
                if (info.offset.y < -50) {
                    handleSwipe();
                }
            }}
        >
            {/* Top Section: Date & Time */}
            <div className="flex flex-col items-center mt-4">
                <div className="flex items-center gap-2 mb-2 opacity-90">
                    <Lock size={14} fill="currentColor" className="text-white" />
                    <span className="text-[17px] font-semibold tracking-wide text-white">
                        {time.toLocaleDateString('en-US', dateOptions)}
                    </span>
                    <span className="text-[10px] text-white/50 ml-2 border border-white/20 px-1 rounded">v17.1</span>
                </div>

                {/* Massive Time Display */}
                <div className="text-[92px] leading-none font-bold text-white tracking-tight drop-shadow-lg font-sf">
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                </div>
            </div>

            {/* Notification Center Placeholder (Space) */}
            <div className="flex-1 w-full flex flex-col items-center justify-center p-4">
                {/* Notifications would pile up here */}
            </div>

            {/* Bottom Shortcuts */}
            <div className="w-full px-12 flex justify-between items-end mb-4 relative z-20">
                {/* Flashlight */}
                <button className="w-[50px] h-[50px] rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-white active:bg-white active:text-black transition-all shadow-lg active:scale-90">
                    <Flashlight size={24} fill="currentColor" />
                </button>

                {/* Camera */}
                <button
                    onClick={() => console.log("Camera Launch")}
                    className="w-[50px] h-[50px] rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center text-white active:bg-white active:text-black transition-all shadow-lg active:scale-90"
                >
                    <Camera size={24} fill="currentColor" />
                </button>
            </div>

            {/* Home Indicator / Swipe Text */}
            <div className="absolute bottom-2 flex flex-col items-center gap-1 z-10 pointer-events-none">
                <span className="text-white/60 text-xs font-semibold tracking-wider animate-pulse">
                    {teamId ? 'Swipe up to open' : 'Swipe up to Login'}
                </span>
                <div className="w-[130px] h-[5px] bg-white rounded-full opacity-80 shadow-md"></div>
            </div>
        </motion.div>
    );
};
