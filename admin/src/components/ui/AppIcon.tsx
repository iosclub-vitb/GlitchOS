import React from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import clsx from 'clsx';

interface AppIconProps {
    name: string;
    icon: React.ReactNode;
    color: string;
    isLocked?: boolean;
    onClick?: () => void;
    notificationCount?: number;
}

export const AppIcon: React.FC<AppIconProps> = ({
    name,
    icon,
    color,
    isLocked = false,
    onClick,
    notificationCount
}) => {
    return (
        <div className="flex flex-col items-center gap-1">
            <motion.button
                whileTap={!isLocked ? { scale: 0.9 } : { x: [0, -5, 5, -5, 5, 0] }}
                onClick={onClick}
                className={clsx(
                    "relative w-[60px] h-[60px] rounded-[14px] flex items-center justify-center text-white shadow-md transition-all duration-300 ios-icon",
                    isLocked ? "bg-gray-800/50 backdrop-blur-sm opacity-50 grayscale" : color
                )}
            >
                {isLocked ? <Lock size={24} className="text-gray-400" /> : icon}

                {/* Notification Badge */}
                {!isLocked && notificationCount && notificationCount > 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold border border-black">
                        {notificationCount}
                    </div>
                )}
            </motion.button>
            <span className="text-[11px] font-medium tracking-wide text-gray-200 drop-shadow-md">
                {name}
            </span>
        </div>
    );
};
