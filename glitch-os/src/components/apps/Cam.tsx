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
                {/* Clean QR Scanner Interface */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white/30 rounded-2xl overflow-hidden shadow-[0_0_0_2000px_rgba(0,0,0,0.6)] box-border">
                    {/* Corner accents */}
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-500 rounded-tl-xl mt-[-2px] ml-[-2px]"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-500 rounded-tr-xl mt-[-2px] mr-[-2px]"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-500 rounded-bl-xl mb-[-2px] ml-[-2px]"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-500 rounded-br-xl mb-[-2px] mr-[-2px]"></div>

                    {/* Scanning Line */}
                    <div className="w-full h-[2px] bg-green-500 shadow-[0_0_15px_#22c55e] animate-scanner"></div>
                </div>

                <div className="absolute bottom-32 w-full text-center">
                    <p className="text-white font-medium text-sm drop-shadow-md">Align QR code within the frame</p>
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
