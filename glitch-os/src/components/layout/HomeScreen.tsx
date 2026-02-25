import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon } from '../ui/AppIcon';
import { Briefcase, Terminal, Shield, ShoppingCart, Camera, Settings, Mail, Map, CloudSun, CreditCard, LogOut } from 'lucide-react';
import { useGame } from '../../context/GameContext';

export const HomeScreen: React.FC = () => {
    const navigate = useNavigate();
    const { appStates, notifications, logout } = useGame();

    const apps = [
        {
            id: 'market',
            name: 'Market',
            icon: <Briefcase size={30} />,
            path: '/black-market',
            color: 'bg-gradient-to-br from-green-400 to-green-600',
            locked: appStates ? !appStates.market : false
        },
        {
            id: 'terminal',
            name: 'Terminal',
            icon: <Terminal size={30} />,
            path: '/terminal',
            color: 'bg-gradient-to-br from-gray-700 to-gray-900',
            locked: appStates ? !appStates.terminal : true
        },
        {
            id: 'defense',
            name: 'Defense',
            icon: <Shield size={30} />,
            path: '/defense',
            color: 'bg-gradient-to-br from-blue-400 to-blue-600',
            locked: appStates ? !appStates.defense : true
        },
        {
            id: 'darkweb',
            name: 'DarkWeb',
            icon: <ShoppingCart size={30} />,
            path: '/dark-web',
            color: 'bg-gradient-to-br from-purple-400 to-purple-600',
            locked: appStates ? !appStates.darkweb : false
        },
        {
            id: 'cam',
            name: 'Cam',
            icon: <Camera size={30} />,
            path: '/cam',
            color: 'bg-gradient-to-br from-zinc-400 to-zinc-500',
            locked: appStates ? !appStates.cam : false
        },
        {
            id: 'bank',
            name: 'Bank',
            icon: <CreditCard size={30} />,
            path: '/bank',
            color: 'bg-gradient-to-br from-blue-600 to-blue-800',
            locked: appStates ? !appStates.bank : false
        },
        // Filler Apps for Realism
        { id: 'mail', name: 'Mail', icon: <Mail size={28} />, path: '#', color: 'bg-blue-400', locked: false },
        { id: 'settings', name: 'Settings', icon: <Settings size={28} />, path: '#', color: 'bg-gray-400', locked: false },
        { id: 'maps', name: 'Maps', icon: <Map size={28} />, path: '#', color: 'bg-green-400', locked: false },
        { id: 'logout', name: 'Logout', icon: <LogOut size={28} />, path: 'logout', color: 'bg-red-500', locked: false },
    ];

    return (
        <div className="px-6 pt-14 pb-8 min-h-full flex flex-col overflow-y-auto custom-scrollbar">

            {/* WIDGETS AREA */}
            <div className="flex gap-4 mb-8 overflow-x-auto no-scrollbar snap-x">
                {/* Calendar Widget */}
                <div className="min-w-[150px] w-[150px] h-[150px] bg-white text-black rounded-[22px] p-4 flex flex-col justify-between shadow-lg snap-start">
                    <div className="text-red-500 font-bold text-sm uppercase">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</div>
                    <div className="text-5xl font-normal tracking-tighter">{new Date().getDate()}</div>
                    <div className="text-gray-500 text-xs font-medium">No events today</div>
                </div>

                {/* Weather Widget */}
                <div className="min-w-[150px] w-[150px] h-[150px] bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded-[22px] p-4 flex flex-col justify-between shadow-lg snap-start">
                    <div className="flex flex-col">
                        <span className="text-sm font-medium">Cupertino</span>
                        <span className="text-4xl font-light">72°</span>
                    </div>
                    <CloudSun size={32} className="self-end text-yellow-300" />
                    <div className="text-xs font-medium opacity-80">Sunny</div>
                </div>
            </div>

            {/* APP GRID */}
            <div className="grid grid-cols-4 gap-y-8 gap-x-5 place-items-center mt-4">
                {apps.map((app) => (
                    <AppIcon
                        key={app.id}
                        name={app.name}
                        icon={app.icon}
                        color={app.color}
                        isLocked={app.locked}
                        onClick={() => {
                            if (!app.locked && app.path !== '#') {
                                if (app.id === 'logout') {
                                    if (window.confirm("Are you sure you want to log out?")) {
                                        logout();
                                    }
                                } else {
                                    navigate(app.path);
                                }
                            }
                        }}
                        notificationCount={app.id === 'market' ? notifications.filter(n => !n.read).length : 0}
                    />
                ))}
            </div>

            {/* Pagination Dots */}
            <div className="mt-auto mb-20 flex justify-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full"></div>
                <div className="w-2 h-2 bg-white/30 rounded-full"></div>
                <div className="w-2 h-2 bg-white/30 rounded-full"></div>
            </div>
        </div>
    );
};
