import React, { useState, useRef, useEffect } from 'react';


interface TerminalProps {
    onUnlock?: () => void;
}

export const Terminal: React.FC<TerminalProps> = ({ onUnlock }) => {
    const [input, setInput] = useState('');
    const [history, setHistory] = useState<string[]>(['> SYSTEM.INIT...', '> CONNECTING TO MAINFRAME...', '> ACCESS DENIED. ENCRYPTION LEVEL 7.']);
    const [isError, setIsError] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
        inputRef.current?.focus();
    }, [history]);

    const handleCommand = (cmd: string) => {
        const cleanCmd = cmd.trim().toUpperCase();

        // Basic Commands
        if (cleanCmd === 'HELP') {
            return ['AVAILABLE COMMANDS:', '- STATUS', '- CLEAR', '- UNLOCK <KEY>', '- WHOAMI'];
        }
        if (cleanCmd === 'CLEAR') {
            setHistory([]);
            return [];
        }
        if (cleanCmd === 'STATUS') {
            return ['SYSTEM STATUS: CRITICAL', 'FIREWALL: ACTIVE', 'CONNECTION: UNSECURE'];
        }
        if (cleanCmd === 'WHOAMI') {
            return ['USER: ANONYMOUS', 'ROLE: HACKER', 'TARGET: GLITCH_OS'];
        }

        // Puzzle Logic (Mock)
        if (cleanCmd.startsWith('UNLOCK')) {
            const key = cleanCmd.split(' ')[1];
            if (key === 'DELTA') { // Example Key
                onUnlock?.();
                return ['> DECRYPTING...', '> ACCESS GRANTED.', '> PHASE 1 UNLOCKED.'];
            } else {
                setIsError(true);
                setTimeout(() => setIsError(false), 500);
                return ['> PASSWORD INCORRECT.', '> ACCESS DENIED.'];
            }
        }

        return [`> COMMAND NOT RECOGNIZED: ${cmd}`];
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const newHistory = [...history, `> ${input}`];
        const response = handleCommand(input);

        if (input.trim().toUpperCase() !== 'CLEAR') {
            setHistory([...newHistory, ...response]);
        }

        setInput('');
    };

    return (
        <div
            className={`h-full bg-black font-mono text-neon-green p-4 flex flex-col overflow-hidden border-2 border-neon-green rounded-lg ${isError ? 'animate-shake border-red-500 text-red-500' : ''}`}
            onClick={() => inputRef.current?.focus()}
        >
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
                {history.map((line, i) => (
                    <div key={i} className="break-words">{line}</div>
                ))}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2 border-t border-neon-green/30 pt-2">
                <span className="text-neon-green animate-pulse">{'>'}</span>
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-neon-green placeholder-neon-green/30 uppercase"
                    placeholder="ENTER COMMAND..."
                    autoFocus
                />
            </form>
        </div>
    );
};
