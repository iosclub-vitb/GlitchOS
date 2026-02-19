import React from 'react';
import { User, MessageSquare, Settings, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export const Dock: React.FC = () => {
    return (
        <div className="absolute bottom-6 left-4 right-4 h-[96px] bg-white/10 backdrop-blur-[50px] backdrop-saturate-[180%] rounded-[32px] border border-white/20 flex items-center justify-around px-4 z-40 shadow-2xl ring-1 ring-white/10">
            <DockItem icon={<User size={30} />} onClick={() => console.log('ID Card')} color="bg-blue-500" />
            <DockItem icon={<MessageSquare size={30} />} onClick={() => console.log('Messages')} notificationCount={2} color="bg-green-500" />
            <DockItem icon={<Globe size={30} />} onClick={() => console.log('Net')} color="bg-blue-400" />
            <DockItem icon={<Settings size={30} />} onClick={() => console.log('Settings')} color="bg-gray-500" />
        </div>
    );
};

const DockItem: React.FC<{ icon: React.ReactNode; onClick?: () => void; notificationCount?: number; color?: string }> = ({ icon, onClick, notificationCount, color }) => {
    return (
        <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onClick}
            className={`relative w-[60px] h-[60px] rounded-[14px] flex items-center justify-center text-white transition-colors shadow-sm ${color || 'bg-gray-700'}`}
        >
            {icon}
            {notificationCount && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold border border-black z-10">
                    {notificationCount}
                </div>
            )}
        </motion.button>
    );
};
