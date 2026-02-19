import React, { useRef, useEffect, useState } from 'react';
import { RefreshCcw, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Cam: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const navigate = useNavigate();
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' }
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setHasPermission(true);
                }
            } catch (err) {
                console.error("Camera Error:", err);
                setHasPermission(false);
            }
        };

        startCamera();

        return () => {
            // Cleanup stream
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <div className="min-h-full bg-black flex flex-col relative overflow-hidden">
            {/* Glitch Overlay */}
            <div className="absolute inset-0 pointer-events-none z-20 mix-blend-overlay opacity-50 bg-[url('https://media.giphy.com/media/26ybw6jR8w8B9X63m/giphy.gif')] bg-cover"></div>

            {/* Scanlines */}
            <div className="absolute inset-0 pointer-events-none z-20 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[size:10px_10px] opacity-20"></div>

            {/* Camera View */}
            <div className="flex-1 relative flex items-center justify-center bg-gray-900 overflow-hidden">
                {hasPermission === false && (
                    <div className="text-red-500 font-mono text-center p-4 z-30">
                        CAMERA_Offline<br />Check Permissions
                    </div>
                )}

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover filter contrast-125 saturate-150 hue-rotate-15 sepia-[.3]"
                />

                {/* HUD Elements */}
                <div className="absolute top-4 left-4 z-30 font-mono text-neon-green text-xs">
                    REC ● [ 00:00:00 ]
                </div>
                <div className="absolute bottom-20 left-4 z-30 font-mono text-neon-green text-xs">
                    ISO 800 | F/2.8
                </div>
                <div className="absolute inset-0 border-[20px] border-black/20 z-10 pointer-events-none"></div>

                {/* Focusing Box */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-white/50 z-30 opacity-50">
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-white"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-white"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-white"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-white"></div>
                </div>
            </div>

            {/* Controls */}
            <div className="absolute bottom-0 w-full h-24 bg-black/60 backdrop-blur flex items-center justify-around z-40 pb-4">
                <button onClick={() => navigate('/')} className="p-3 bg-white/10 rounded-full hover:bg-white/20">
                    <ChevronLeft className="text-white" />
                </button>

                <div className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform bg-white/20">
                    <div className="w-12 h-12 bg-white rounded-full"></div>
                </div>

                <button className="p-3 bg-white/10 rounded-full hover:bg-white/20">
                    <RefreshCcw className="text-white" size={20} />
                </button>
            </div>
        </div>
    );
};
