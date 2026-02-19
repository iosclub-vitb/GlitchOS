import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Flashlight, Camera } from 'lucide-react';

interface LockScreenProps {
    onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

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
                    onUnlock();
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
                    Swipe up to open
                </span>
                <div className="w-[130px] h-[5px] bg-white rounded-full opacity-80 shadow-md"></div>
            </div>
        </motion.div>
    );
};
