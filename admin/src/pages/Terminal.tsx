import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Terminal as TerminalIcon, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export const Terminal: React.FC = () => {
    const navigate = useNavigate();
    const [input, setInput] = useState('');
    const [logs, setLogs] = useState<string[]>(['> SYSTEM_READY', '> AWAITING_INPUT...']);
    const [isError, setIsError] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.toUpperCase() === 'GLITCH') {
            setIsSuccess(true);
            setLogs(prev => [...prev, `> INPUT: ${input}`, '> ACCESS GRANTED.', '> DECRYPTING NEXT CLUE...']);
            // Should unlock next phase in real app
        } else {
            setIsError(true);
            setLogs(prev => [...prev, `> INPUT: ${input}`, '> ERROR: INVALID_KEY', '> ACCESS DENIED.']);
            setTimeout(() => setIsError(false), 500);
        }
        setInput('');
    };

    return (
        <div className="min-h-full bg-black text-neon-green font-mono flex flex-col p-4 relative overflow-hidden">
            {/* Retro Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] opacity-5 mix-blend-screen"></div>

            {/* Header */}
            <div className="flex items-center mb-6 z-10 border-b border-neon-green/30 pb-2">
                <button onClick={() => navigate('/')} className="mr-2 hover:bg-neon-green/20 p-1 rounded">
                    <ChevronLeft />
                </button>
                <TerminalIcon className="mr-2" size={20} />
                <h1 className="text-xl tracking-widest">TERMINAL_V3</h1>
            </div>

            {/* Logs/Output */}
            <div className="flex-1 overflow-y-auto mb-4 space-y-1 text-sm z-10 custom-scrollbar opacity-80">
                {logs.map((log, i) => (
                    <div key={i} className="break-words">{log}</div>
                ))}
                {isSuccess && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-neon-blue border border-neon-blue p-2 mt-2"
                    >
                        NEXT CLUE: Locate the Red Server.
                    </motion.div>
                )}
            </div>

            {/* Input Area */}
            <motion.form
                onSubmit={handleSubmit}
                animate={isError ? { x: [-5, 5, -5, 5, 0] } : {}}
                transition={{ type: "spring", stiffness: 300, damping: 10 }}
                className="z-10"
            >
                <div className={clsx(
                    "flex items-center border p-2 rounded bg-black",
                    isError ? "border-red-500 text-red-500" : "border-neon-green text-neon-green focus-within:ring-1 ring-neon-green"
                )}>
                    <span className="mr-2 blink">{'>'}</span>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="bg-transparent border-none outline-none w-full font-mono uppercase placeholder-green-900"
                        placeholder="ENTER_DECRYPTION_KEY..."
                        autoFocus
                    />
                </div>
                {isError && <div className="text-red-500 text-xs mt-1">INCORRECT CODE</div>}
            </motion.form>

            {/* Hint Button */}
            <div className="mt-8 z-10">
                <button className="w-full py-3 border border-yellow-600 text-yellow-500 flex items-center justify-center gap-2 hover:bg-yellow-900/20 transition-colors uppercase text-sm tracking-wider">
                    <AlertTriangle size={16} />
                    Buy Hint (1 Lemon)
                </button>
            </div>
        </div>
    );
};
