import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

export const Cam: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string>('');

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera Error:", err);
            setError("CAMERA OFFLINE");
        }
    };

    useEffect(() => {
        startCamera();
        return () => {
            stream?.getTracks().forEach(track => track.stop());
        };
    }, []);

    return (
        <div className="h-full bg-black relative overflow-hidden flex flex-col">
            <div className="absolute inset-0 pointer-events-none z-10">
                {/* Glitch Overlay */}
                <div className="w-full h-full opacity-30 mix-blend-overlay bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] bg-cover"></div>
                <div className="absolute top-4 right-4 text-neon-green font-mono text-xs animate-pulse">REC ●</div>

                {/* Target Reticle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-white/30">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white"></div>
                </div>
            </div>

            {error ? (
                <div className="flex-1 flex flex-col items-center justify-center text-red-500 space-y-4">
                    <Camera size={48} className="opacity-50" />
                    <p className="font-mono">{error}</p>
                    <button onClick={startCamera} className="px-4 py-2 border border-red-500 rounded hover:bg-red-500/20">RETRY</button>
                </div>
            ) : (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover filter contrast-125 saturate-50 sepia-[.3]"
                />
            )}

            <div className="absolute bottom-8 left-0 w-full flex justify-center z-20">
                <button className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform bg-white/10 backdrop-blur-sm">
                    <div className="w-12 h-12 bg-white rounded-full"></div>
                </button>
            </div>
        </div>
    );
};
