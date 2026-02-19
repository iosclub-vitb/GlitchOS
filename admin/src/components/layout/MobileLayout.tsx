import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Dock } from '../ui/Dock';
import { LockScreen } from './LockScreen';
import { BootSequence } from './BootSequence';

export const MobileLayout: React.FC = () => {
    const location = useLocation();
    const isHomeScreen = location.pathname === '/';

    const [isLocked, setIsLocked] = useState(true);
    const [isBooting, setIsBooting] = useState(true);

    return (
        <div className="flex justify-center items-center min-h-screen bg-[#1a1a1a] overflow-hidden py-10">
            {/* 
              REALISTIC IPHONE 15 / 16 PRO FRAME 
              Desktop: Shows chassis details, buttons, shadows.
              Mobile: Fullscreen, no chassis.
            */}
            <div className="relative group">

                {/* DEVICE CHASSIS (Generic 'Not-Mobile' View via Media Query) */}
                <div className="hidden md:block absolute -inset-[3px] bg-[#3a3a3a] rounded-[60px] shadow-xl z-0"></div>
                <div className="hidden md:block absolute -inset-[1px] bg-[#000] rounded-[58px] z-0"></div>

                {/* Physical Buttons (Desktop Only) */}
                {/* Power Button */}
                <div className="hidden md:block absolute top-[200px] -right-[6px] w-[3px] h-[100px] bg-[#2a2a2a] rounded-r-md z-0" />
                {/* Volume Up */}
                <div className="hidden md:block absolute top-[170px] -left-[6px] w-[3px] h-[60px] bg-[#2a2a2a] rounded-l-md z-0" />
                {/* Volume Down */}
                <div className="hidden md:block absolute top-[240px] -left-[6px] w-[3px] h-[60px] bg-[#2a2a2a] rounded-l-md z-0" />
                {/* Action Button */}
                <div className="hidden md:block absolute top-[110px] -left-[6px] w-[3px] h-[30px] bg-[#2a2a2a] rounded-l-md z-0" />

                {/* MAIN SCREEN CONTAINER */}
                <div className="relative w-full h-full md:w-[430px] md:h-[932px] bg-black md:rounded-[50px] overflow-hidden ring-8 ring-black relative z-10 shadow-2xl">

                    {/* Wallpaper */}
                    {/* Wallpaper - User Provided Pinimg */}
                    <div
                        className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-700"
                        style={{
                            backgroundImage: "url('https://i.pinimg.com/1200x/c7/55/bb/c755bbe7e08116db23ab3e49db82da29.jpg')",
                            filter: isLocked ? 'blur(15px)' : 'none'
                        }}
                    />

                    {/* Grain Texture Overlay */}
                    <div className="absolute inset-0 z-[1] opacity-20 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>

                    {/* Screen Inner Shadow / Vignette for depth */}
                    <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_40px_rgba(0,0,0,0.2)] z-20 rounded-[50px]"></div>

                    {/* Boot Sequence */}
                    {isBooting && <div className="absolute inset-0 z-[100] bg-black rounded-[50px] overflow-hidden">
                        <BootSequence onComplete={() => setIsBooting(false)} />
                    </div>}

                    {/* Lock Screen */}
                    {!isBooting && isLocked && (
                        <div className="absolute inset-0 z-[60] bg-transparent backdrop-blur-sm rounded-[50px] overflow-hidden">
                            <LockScreen onUnlock={() => setIsLocked(false)} />
                        </div>
                    )}

                    {/* STATUS BAR */}
                    <div className="absolute top-0 w-full h-14 flex justify-between items-start pt-4 px-8 z-50 pointer-events-none mix-blend-plus-lighter">
                        <span className="text-[15px] font-semibold tracking-wide text-white">9:41</span>
                        <div className="flex gap-2 items-center">
                            <div className="h-3 flex items-end gap-[2px]">
                                <div className="w-[3px] h-[4px] bg-white rounded-[1px]"></div>
                                <div className="w-[3px] h-[6px] bg-white rounded-[1px]"></div>
                                <div className="w-[3px] h-[8px] bg-white rounded-[1px]"></div>
                                <div className="w-[3px] h-[10px] bg-white rounded-[1px]"></div>
                            </div>
                            <div className="w-6 h-3 border border-white/30 rounded-[4px] relative bg-white/10">
                                <div className="absolute inset-[2px] right-2 bg-white rounded-[1px]"></div>
                                <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-[2px] h-1.5 bg-white/50 rounded-r-[1px]"></div>
                            </div>
                        </div>
                    </div>

                    {/* DYNAMIC ISLAND */}
                    {/* DYNAMIC ISLAND */}
                    <div className="absolute top-[11px] left-1/2 transform -translate-x-1/2 w-[120px] h-[36px] bg-black rounded-[23px] z-[55] flex items-center justify-center pointer-events-none shadow-[0_0_5px_rgba(0,0,0,0.5)] border border-white/5 overflow-hidden">
                        {/* Camera Lens Reflection */}
                        <div className="absolute right-3 w-3 h-3 bg-[#0a0a0a] rounded-full flex items-center justify-center border border-white/10">
                            <div className="w-1 h-1 bg-[#2f2f2f] rounded-full blur-[0.5px]"></div>
                        </div>
                        {/* Glass Gloss */}
                        <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent opacity-50"></div>
                    </div>

                    {/* CONTENT AREA */}
                    <div className="h-full pt-14 pb-8 overflow-y-auto custom-scrollbar relative z-30">
                        <Outlet />
                    </div>

                    {/* DOCK */}
                    {isHomeScreen && !isLocked && !isBooting && (
                        <div className="absolute bottom-2 w-full px-4 z-40">
                            <Dock />
                        </div>
                    )}

                    {/* HOME INDICATOR */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[140px] h-[5px] bg-white/80 rounded-full z-50 pointer-events-none shadow-lg backdrop-blur-md"></div>
                </div>
            </div>
        </div>
    );
};
