import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface BootSequenceProps {
    onComplete: () => void;
}

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
    const [lines, setLines] = useState<string[]>([]);

    useEffect(() => {
        const bootText = [
            "INITIALIZING KERNEL...",
            "LOADING GLITCH_OS v17.0...",
            "MOUNTING FILE SYSTEM... [OK]",
            "ESTABLISHING SECURE CONNECTION...",
            "BYPASSING FIREWALL... [SUCCESS]",
            "DECRYPTING USER DATA...",
            "SYSTEM READY."
        ];

        let delay = 0;
        bootText.forEach((line, index) => {
            delay += Math.random() * 500 + 200;
            setTimeout(() => {
                setLines(prev => [...prev, line]);
                if (index === bootText.length - 1) {
                    setTimeout(onComplete, 800);
                }
            }, delay);
        });
    }, [onComplete]);

    return (
        <div className="absolute inset-0 bg-black z-[100] p-8 font-mono text-neon-green text-xs md:text-sm flex flex-col justify-end pb-20 rounded-[40px] overflow-hidden">
            {lines.map((line, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-1"
                >
                    {`> ${line}`}
                </motion.div>
            ))}
            <div className="animate-pulse mt-2">_</div>
        </div>
    );
};
